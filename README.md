# Penguin Analytics Pipeline: Unsupervised Clustering and Inference

This project implements a full-stack machine learning pipeline for clustering penguin species based on the Palmer Penguins (LTER) dataset. It spans initial data exploration and model optimization in Python to a production-grade deployment using an Express-based inference engine and a React 19 interface.

## 1. Research and Model Development


### Data Preprocessing
The model is built on four primary anatomical features: `culmen_length_mm`, `culmen_depth_mm`, `flipper_length_mm`, and `body_mass_g`. The preprocessing steps include:
- **Null Value Mitigation:** Records with missing anatomical measurements were identified and removed to prevent noise in the distance calculations.
- **Feature Scaling:** Since the K-Means algorithm is sensitive to feature magnitude, all dimensions were transformed using a standard scaler (z-score normalization) to ensure uniform weight distribution across variables.

### Optimization (The Elbow Method)
To identify the optimal number of clusters ($k$), inertia—defined as the within-cluster sum of squares—was calculated for a range of 1 to 10 clusters. An "elbow" point was detected at $k=3$, reflecting the three biological species within the dataset (Adelie, Gentoo, and Chinstrap).

### Validation
The final model was validated by cross-tabulating the cluster assignments against the original species labels, confirming that the unsupervised mathematical groupings accurately mirror biological classifications.

## 2. System Architecture

### Inference Layer (Express.js)
The research-phase scaling parameters (means and standard deviations) were ported to a Node.js environment to allow real-time inference without requiring a Python runtime. 
- **Endpoint:** `POST /api/predict`
- **Logic:** Scaled input features are compared against pre-calculated centroids in Euclidean space using a minimum-distance assignment strategy.

### Client Interface (React 19)
The frontend is designed as a technical dashboard for interacting with the model:
- **Live Predictor:** Features a range-slider interface for simulated anatomical inputs.
- **Telemetry Log:** A technical console that monitors the status of the inference pipeline.
- **Centroid Matrix:** Provides a reference table of the mathematical "averages" for each identified cluster.

## 3. Technology Stack

- **Data Stack:** Python, Pandas, Scikit-Learn, Matplotlib.
- **Server Stack:** Node.js, Express, tsx.
- **Frontend Stack:** React 18+, Tailwind CSS, Framer Motion, Lucide Icons.
- **Build System:** Vite.

## 4. Local Development

### Installation
```bash
npm install
```

### Development Mode
Runs the Vite dev server with Express middleware:
```bash
npm run dev
```

### Production Build
Compiles static assets and prepares the application for deployment:
```bash
npm run build
```

## 5. Model Results
The clustering result identifies three distinct morphological groupings:
- **Cluster 0:** Corresponds to the smaller Adélie species.
- **Cluster 1:** Identifies the larger Gentoo species (characterized by higher body mass and flipper length).
- **Cluster 2:** Identifies the Chinstrap species (characterized by longer bill length and moderate body mass).
