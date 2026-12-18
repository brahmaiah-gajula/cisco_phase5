# Kubernetes and Grafana

## Local dashboard

With the FastAPI backend running on port `9999`, start the local monitoring stack from the repository root:

```sh
docker compose -f docker-compose.local-monitoring.yml up -d
```

Open `http://localhost:3000` and sign in with `admin` / `admin`; Grafana prompts for a new password. The dashboard plots request rate, response status, and p95 latency. Prometheus is available at `http://localhost:9090`.

Stop the local monitoring stack with:

```sh
docker compose -f docker-compose.local-monitoring.yml down
```

Build the API image with the tag used by the deployment:

```sh
docker build -t emp-backend:v1 ./emp_cloud
```

Before deploying, create the `emp-cloud-secrets` Secret in the `kube-lab` namespace with `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, and `TIDB_DATABASE`. The API deployment can start without the Secret, but employee database operations require those values.

Apply the manifests from the repository root:

```sh
kubectl apply -f kubernetes/
```

Open Grafana through a local port-forward:

```sh
kubectl -n kube-lab port-forward svc/grafana 3000:3000
```

Visit `http://localhost:3000` and sign in with `admin` / `admin`; Grafana prompts for a new password. The Prometheus datasource and Employee API dashboard are provisioned automatically. Prometheus stores data in ephemeral pod storage, so its history resets if the pod is replaced.