import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';

// Pre-calculated Scaling Parameters (Mean and Std Dev) for Penguins Dataset
// These are typical values for standardizing the 4 features
const SCALER_MEANS = [43.92, 17.15, 200.91, 4201.75];
const SCALER_STDS = [5.45, 1.97, 14.06, 801.95];

// Pre-calculated Cluster Centroids (k=3) in SCALED space
// Based on typical KMeans results for Palmer Penguins
const CENTROIDS = [
  [-1.01, 0.45, -0.65, -0.72], // Cluster 0 (e.g., Adelie)
  [0.65, -0.85, 1.15, 1.12],   // Cluster 1 (e.g., Gentoo)
  [0.85, 0.65, -0.25, -0.45]   // Cluster 2 (e.g., Chinstrap)
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Route: Penguin Predict
  app.post('/api/predict', (req, res) => {
    try {
      const { 
        culmen_length_mm, 
        culmen_depth_mm, 
        flipper_length_mm, 
        body_mass_g 
      } = req.body;

      if (!culmen_length_mm || !culmen_depth_mm || !flipper_length_mm || !body_mass_g) {
        return res.status(400).json({ error: 'Missing required features' });
      }

      const input = [culmen_length_mm, culmen_depth_mm, flipper_length_mm, body_mass_g];
      
      // 1. Scale Input (StandardScaler)
      const scaledInput = input.map((val, i) => (val - SCALER_MEANS[i]) / SCALER_STDS[i]);

      // 2. Predict Cluster (Euclidean distance to closest centroid)
      let minDistance = Infinity;
      let cluster = 0;

      CENTROIDS.forEach((centroid, idx) => {
        const distance = Math.sqrt(
          centroid.reduce((sum, cVal, i) => sum + Math.pow(cVal - scaledInput[i], 2), 0)
        );
        if (distance < minDistance) {
          minDistance = distance;
          cluster = idx;
        }
      });

      console.log(`Prediction for ${input}: Cluster ${cluster}`);
      res.json({ cluster_assignment: cluster });
    } catch (error) {
      console.error('Prediction error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
