const CandidateModel = require('../models/candidate');

module.exports = {
    register: async function (req, res) {
        const { email, name, election_address } = req.body;

        try {
            // Save to Database (Email is optional now)
            await CandidateModel.create({
                email: email || '',
                name,
                election_address
            });

            res.json({ 
                status: 'success', 
                message: 'Candidate registered successfully!' 
            });

        } catch (err) {
            console.error('Candidate Registration Error:', err);
            res.json({ 
                status: 'error', 
                message: err.message || 'Error registering candidate.' 
            });
        }
    },
};
