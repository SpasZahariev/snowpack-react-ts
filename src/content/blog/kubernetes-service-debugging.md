---
title: Debugging a Kubernetes Service, one hop at a time
date: 2023-02-07
description: How a request gets from a Service to a Pod, and the order I check things in when it doesn't arrive.
tags: Kubernetes, Networking, Debugging
---

When a Kubernetes Service doesn't answer, it is tempting to start changing YAML. I find it easier to follow the request and check each hop. There aren't many of them.

## The path

Here is a Service that can be reached from outside the cluster:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: web
  namespace: demo
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 3000
      targetPort: 80
      nodePort: 32000
```

The three port fields are easy to mix up:

- `nodePort` is opened on the cluster's nodes, for callers outside the cluster. If you leave it out, Kubernetes picks one, by default from 30000-32767.
- `port` is the Service's own port, for callers inside the cluster.
- `targetPort` is the port the container listens on. If you leave it out, it takes the value of `port`.

So an outside caller uses `<node-ip>:32000`, another Pod in the namespace uses `web:3000`, and both end up on port 80 of a Pod. A `ClusterIP` Service, the default type, works the same way without the node port.

![Outside callers use the node port and Pods use the Service port. The Service forwards to port 80 on ready Pods only.](../../images/blog/service-path.svg)

## Selectors and endpoints

A Service knows nothing about Deployments. Its `selector` matches labels on Pods, in this case every Pod in `demo` labelled `app: web`. The labels on the Service itself, or on the Deployment object, play no part in it. The ones that count are in the Deployment's Pod template:

```yaml
spec:
  template:
    metadata:
      labels:
        app: web
```

Kubernetes keeps a list of the matching Pod addresses, called endpoints. Traffic is spread over the ready ones. Don't rely on strict round robin, though: with kube-proxy in iptables mode, the backend is [picked at random](https://kubernetes.io/docs/reference/networking/virtual-ips/).

Because the link is only labels, one Service can cover several Deployments, which is how a simple canary works. It also makes blue/green switching a small change. My first version of this deleted the Service and recreated it pointing at the new Deployment, which leaves a gap with no Service at all. Changing the selector avoids that:

```bash
kubectl patch svc web -n demo \
  -p '{"spec":{"selector":{"app":"web","version":"green"}}}'
```

This assumes the new Pods carry a `version: green` label and are already ready.

## When it doesn't work

I go from the cheap checks to the more specific ones.

![Checklist: Pods running, Pods ready, Service has endpoints, curl to the Pod IP works, curl to the Service works.](../../images/blog/service-debugging.svg)

*Work down the list. The first "no" tells you where to look.*

**1. Get.** Are the Pods running, are they ready, and do they have the labels I expect?

```bash
kubectl get pods -n demo --show-labels -o wide
kubectl get svc web -n demo
```

**2. Describe.** If a Pod looks wrong, the events at the bottom of this output usually say why: an image that can't be pulled, a failed probe, nowhere to schedule it.

```bash
kubectl describe pod <pod> -n demo
```

**3. Logs.** If the container started and then exited with a non-zero code, the reason is more likely to be in its own output. After a restart, `--previous` shows the logs of the container that died.

```bash
kubectl logs <pod> -n demo
kubectl logs <pod> -n demo --previous
```

**4. Endpoints.** If the Pods look healthy, check that the Service has found them.

```bash
kubectl get endpoints web -n demo
```

An empty list means that the selector doesn't match any Pod labels, or that the matching Pods aren't ready. If there are addresses, check that the port next to them is the one your app listens on.

**5. Curl from inside.** A throwaway Pod takes the node port and everything outside the cluster out of the picture:

```bash
kubectl run tmp -n demo --rm -i --restart=Never \
  --image=nginx:alpine -- curl -sS -m 5 http://web:3000
```

`-m 5` gives up after five seconds and `--rm` deletes the Pod afterwards. Then run it again with `http://<pod-ip>:80`:

- If the Pod IP works and the Service doesn't, look at the Service's ports and selector.
- If neither works, look at the app, its port, or a NetworkPolicy blocking the traffic.
- If both work, the problem is further out, at the node port, a firewall or the Ingress.

**6. Permissions.** Sometimes the thing that fails is a `kubectl` command, or an app calling the Kubernetes API. You can ask directly:

```bash
kubectl auth can-i get pods -n demo
kubectl auth can-i get pods -n demo \
  --as=system:serviceaccount:demo:default
```

The second form checks a service account, provided you are allowed to impersonate it.

## Running, but not ready

A Pod can be `Running` and still get no traffic, and the reason is usually its readiness probe. The two main probes have different consequences:

- When a **readiness** probe fails, the Pod is taken out of the Service's ready endpoints. The container keeps running.
- When a **liveness** probe fails, the container is restarted.

Both act after `failureThreshold` failures in a row, and both keep running for the life of the container.

```yaml
readinessProbe:
  httpGet:
    path: /
    port: 80
  periodSeconds: 5
livenessProbe:
  httpGet:
    path: /
    port: 80
  initialDelaySeconds: 10
  periodSeconds: 10
```

The symptoms point to the probe. Missing endpoints with no restarts suggest readiness. A climbing restart count suggests liveness, or an app that is crashing by itself. `kubectl describe pod` shows the probe failures in either case.

The Kubernetes docs have a longer [guide to debugging Services](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/) that carries on into DNS and kube-proxy, for when all of the above looks fine.
