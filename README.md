# Penguin Species Clustering

An end-to-end **unsupervised learning project** that turns four penguin measurements into three K-Means cluster assignments, then exposes the result through a React dashboard and an Express API. The repository combines a reproducible analysis notebook with a browser-based inference experience.

## Overview

The analysis uses `penguins_size.csv`, cleans rows missing `culmen_length_mm`, and standardizes four numeric measurements before fitting K-Means. The notebook evaluates candidate values of `k` from 1 through 10 with the elbow-method inertia curve, then fits a final model with `k=3` and `random_state=42`.

The web application lets a user adjust measurement sliders for culmen length, culmen depth, flipper length, and body mass. It sends those values to `POST /api/predict`; the Express server standardizes the input with stored parameters and assigns the nearest precomputed centroid by Euclidean distance. The interface then displays the numeric cluster and a descriptive label.

```mermaid
flowchart LR
    A[penguins_size.csv] --> B[Notebook: remove missing culmen length]
    B --> C[StandardScaler]
    C --> D[Elbow scan k=1..10]
    C --> E[K-Means k=3]
    E --> F[penguins_clustered_results.csv]
    E -. exported parameters and centroids .-> G[Express /api/predict]
    H[React measurement sliders] --> G
    G --> I[Cluster assignment]
    I --> J[Dashboard result]
```

## Features

- **Notebook-based clustering workflow:** preprocessing, scaling, elbow analysis, final K-Means fitting, cluster means, and a species-by-cluster crosstab are recorded in `penguin_clustering_kmeans.ipynb`.
- **Interactive prediction dashboard:** the React UI provides four range sliders, a calculation state, telemetry-style status messages, cluster descriptions, and a centroid matrix.
- **JSON inference endpoint:** `POST /api/predict` accepts the four numeric features and returns `{ "cluster_assignment": <number> }`.
- **Saved analysis artifact:** `penguins_clustered_results.csv` contains the cleaned records alongside `Cluster_Label` and `Cluster` assignments.

## Technology stack

| Area | Evidence in the repository |
| --- | --- |
| Analysis | Python notebook using Pandas, NumPy, scikit-learn, and Matplotlib |
| Modeling | `StandardScaler` and `KMeans` from scikit-learn |
| Server | Node.js, Express, TypeScript executed with `tsx`, and CORS middleware |
| Client | React 19, TypeScript, Tailwind CSS, Motion, and Lucide React |
| Build | Vite 6 with the React and Tailwind Vite plugins |
| Data formats | CSV input and output, Jupyter notebook for analysis |

## Repository structure

```text
.
├── penguin_clustering_kmeans.ipynb   # preprocessing, model selection, fitting, analysis
├── penguins_size.csv                 # compact modeling dataset used by the notebook
├── penguins_lter.csv                 # larger LTER-format source file tracked in the repo
├── penguins_clustered_results.csv    # saved cluster assignments
├── server.ts                         # Express + Vite server and /api/predict route
├── src/
│   ├── App.tsx                       # dashboard and prediction request flow
│   ├── main.tsx                      # React entry point
│   └── index.css                     # Tailwind theme and global styles
├── api.py                            # separate FastAPI inference draft
├── package.json                      # scripts and JavaScript dependencies
└── vite.config.ts                    # Vite, React, Tailwind, and environment setup
```

## Analysis and modeling workflow

The notebook reads `penguins_size.csv`, checks missing values, and drops rows missing `culmen_length_mm`. It removes `species`, `island`, and `sex` from the feature matrix, retaining `culmen_length_mm`, `culmen_depth_mm`, `flipper_length_mm`, and `body_mass_g`. `StandardScaler` is fitted to those measurements so that K-Means distance calculations are not dominated by the measurement units.

Inertia is collected for `k` values from 1 to 10 and plotted. The notebook then fits `KMeans(n_clusters=3, random_state=42, n_init='auto')`, computes cluster-level feature means, compares assignments with the original species labels, and writes `penguins_clustered_results.csv`.

## Results and current status

The tracked results file contains **342 rows**. Its crosstab is:

| Cluster | Adelie | Chinstrap | Gentoo | Majority label |
| ---: | ---: | ---: | ---: | --- |
| 0 | 24 | 63 | 0 | Chinstrap |
| 1 | 0 | 0 | 123 | Gentoo |
| 2 | 127 | 5 | 0 | Adelie |

Using the majority species within each cluster as a descriptive comparison gives **313/342 records (91.52%)** aligned with their cluster's majority label. This is not a supervised accuracy score: K-Means labels are arbitrary identifiers, and the repository does not include a formal train/test split or additional clustering metrics such as silhouette score.

The browser path is the implemented runtime path. `server.ts` contains hardcoded scaling parameters and centroids that mirror the analysis conceptually, while `api.py` is a separate FastAPI implementation that expects `scaler.joblib` and `kmeans_model.joblib`; those files and a Python dependency manifest are not tracked. There is also a label-description mismatch between the frontend/server comments and the notebook crosstab, so cluster numbers should be treated as model IDs rather than guaranteed species names until the exported centroids and UI labels are reconciled.

## Setup and usage

### Run the dashboard locally

The JavaScript application is the documented runnable path and requires Node.js with npm.

```bash
npm install
npm run dev
```

The server listens on `http://localhost:3000`. In development it mounts Vite middleware and serves the React application. Use the slider controls and choose **Calculate Cluster** to exercise the API-backed prediction flow.

### Build for production

```bash
npm run build
NODE_ENV=production npm run dev
```

The production branch of `server.ts` serves the generated `dist` directory and still listens on port 3000. Other repository scripts are `npm run lint` for TypeScript checking, `npm run preview` for Vite preview, and `npm run clean` to remove `dist`.

### Call the API directly

With the development server running, send all four required measurements as JSON:

```bash
curl -X POST http://localhost:3000/api/predict \
  -H 'Content-Type: application/json' \
  -d '{"culmen_length_mm":45,"culmen_depth_mm":15,"flipper_length_mm":200,"body_mass_g":4000}'
```

The response contains a numeric cluster assignment. The server rejects requests missing any required feature with HTTP 400.

## Future improvements

The next improvements should make the deployed model and the analysis artifact share one source of truth. Export the fitted scaler and K-Means centroids from the notebook, load those artifacts in the server, and reconcile the cluster-to-species descriptions shown by the UI. Add a Python requirements file or remove the unused FastAPI path, then add automated tests for preprocessing and endpoint behavior. Finally, report a clustering metric such as silhouette score and preserve the elbow plot as a tracked artifact so model selection can be reviewed without rerunning the notebook.
