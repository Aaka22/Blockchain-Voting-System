const mongoose = require('mongoose');

const mongoDB = process.env.MONGODB_URI || 'mongodb://localhost/BlockVotes';

// Modern Mongoose connect (no longer needs useNewUrlParser or useUnifiedTopology)
mongoose.connect(mongoDB)
    .then(() => console.log('Successfully connected to MongoDB!'))
    .catch(err => {
        console.error('MongoDB connection error!!');
        console.error('If this is a timeout, check your IP whitelist on MongoDB Atlas.');
    });

mongoose.Promise = global.Promise;

module.exports = mongoose;