import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const PORT = process.env.PORT || 3008;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('combined'));
app.disable('x-powered-by');

// API 1 → JSONPlaceholder
app.use('/api1', createProxyMiddleware({
  target: 'https://jsonplaceholder.typicode.com',
  changeOrigin: true,
  pathRewrite: { '^/api1': '' }
}));

// API 2 → Httpbin
app.use('/api2', createProxyMiddleware({
  target: 'https://httpbin.org',
  changeOrigin: true,
  pathRewrite: { '^/api2': '' }
}));

// API 3 → OpenWeatherMap
app.use('/weather', createProxyMiddleware({
  target: 'https://api.openweathermap.org/data/2.5',
  changeOrigin: true,
  pathRewrite: { '^/weather': '/weather' },
  onProxyReq: (proxyReq, req) => {
    if (req.url.includes('?')) {
      proxyReq.path += `&appid=${process.env.WEATHER_API_KEY}&units=metric`;
    } else {
      proxyReq.path += `?appid=${process.env.WEATHER_API_KEY}&units=metric`;
    }
  }
}));

app.listen(PORT, () => {
  console.log(`🚀 API Gateway running on http://localhost:${PORT}`);
});
