require('dotenv').config({ path: __dirname + '/.env' });
const next = require('next');
const express = require('express');
const voter = require('./routes/voter');
const company = require('./routes/company');
const candidate = require('./routes/candidate');
const bodyParser = require('body-parser');
const mongoose = require('./config/database');
const path = require('path');


const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

mongoose.connection.on('error', console.error.bind(console, 'MongoDB connection error:'));

app.prepare().then(() => {
	const server = express();

	server.use(bodyParser.urlencoded({ extended: true }));
	server.use(bodyParser.json());

	// API Routes
	server.use('/company', company);
	server.use('/voter', voter);
	server.use('/candidate', candidate);

	// Default Next.js handler
	server.all('*', (req, res) => {
		return handle(req, res);
	});

	server.listen(3000, (err) => {
		if (err) throw err;
		console.log('> Ready on http://localhost:3000');
	});
});

