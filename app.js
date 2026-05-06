const express = require('express');
const morgan = require('morgan');
const fs = require('fs');
const url = require('url');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

const productRouter = require('./routes/productRoutes');
const userRouter = require('./routes/userRoutes');
const replaceTemplate = require('./modules/replaceTemplate');
const AppError = require('./utils/appError');

const app = express();

// Load templates and data
const tempOverview = fs.readFileSync(`${__dirname}/templates/template-overview.html`, 'utf-8');
const tempCard = fs.readFileSync(`${__dirname}/templates/template-card.html`, 'utf-8');
const tempItem = fs.readFileSync(`${__dirname}/templates/template-item.html`, 'utf-8');
const data = fs.readFileSync(`${__dirname}/data/products.json`, 'utf-8');
const dataObj = JSON.parse(data);

// Security HTTP headers
app.use(helmet());

// Third-party middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// Built-in middleware
app.use(express.json({ limit: '10kb' }));
app.set('json spaces', 2);

// Data sanitization against NoSQL query injection
// app.use(mongoSanitize());

// Data sanitization against XSS
// app.use(xss());

// Prevent parameter pollution
app.use(
  hpp({
    whitelist: ['price', 'ratingsAverage', 'category']
  })
);

// Static files
app.use(express.static(`${__dirname}/public`));

// Custom middleware
app.use((req, res, next) => {
  console.log('Hello from the middleware!');
  next();
});

app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// Template Routes
app.get('/overview', (req, res) => {
  const cardsHtml = dataObj.map(el => replaceTemplate(tempCard, el)).join('');
  const output = tempOverview.replace('{%ITEM_CARDS%}', cardsHtml);
  res.status(200).send(output);
});

app.get('/', (req, res) => {
  const cardsHtml = dataObj.map(el => replaceTemplate(tempCard, el)).join('');
  const output = tempOverview.replace('{%ITEM_CARDS%}', cardsHtml);
  res.status(200).send(output);
});

app.get('/item', (req, res) => {
  const { query } = url.parse(req.url, true);
  const item = dataObj.find(el => el.id === query.id * 1);
  if (!item) {
    return res.status(404).send('<h1>Item not found</h1>');
  }
  const output = replaceTemplate(tempItem, item);
  res.status(200).send(output);
});

app.get('/api/data', (req, res) => {
  res.status(200).json(dataObj);
});

// API Routes
app.use('/api/v1/products', productRouter);
app.use('/api/v1/users', userRouter);

// Global error handler
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message
  });
});

module.exports = app;