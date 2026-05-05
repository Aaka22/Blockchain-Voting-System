const VoterModel = require('../models/voter');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const saltRounds = 10;

module.exports = {
    create: async function (req, res) {
        try {
            const { email, election_address, election_name, election_description } = req.body;

            const existingVoter = await VoterModel.findOne({ email, election_address });
            if (existingVoter) {
                return res.json({ status: 'error', message: 'Voter already exists' });
            }

            const voter = await VoterModel.create({
                email: email,
                password: email, // Default password is email
                election_address: election_address,
            });

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL,
                    pass: process.env.PASSWORD,
                },
            });

            const mailOptions = {
                from: process.env.EMAIL,
                to: voter.email,
                subject: election_name,
                html: `
                    ${election_description}<br>
                    Your voting ID is: <b>${voter.email}</b><br>
                    Your password is: <b>${voter.email}</b><br>
                    <a href="http://localhost:3000/voter_login">Click here to vote</a>
                `,
            };

            await transporter.sendMail(mailOptions);

            res.json({
                status: 'success',
                message: 'Voter added and email sent successfully!',
            });
        } catch (err) {
            console.error('Voter Creation Error:', err);
            res.json({ status: 'error', message: 'Error adding voter: ' + err.message });
        }
    },

    authenticate: async function (req, res) {
        try {
            const { email, password } = req.body;
            const voter = await VoterModel.findOne({ email });

            if (!voter) {
                return res.json({ status: 'error', message: 'Voter not found' });
            }

            const isMatch = (password === voter.password) || await bcrypt.compare(password, voter.password);

            if (isMatch) {
                res.json({
                    status: 'success',
                    message: 'Voter authenticated',
                    data: { id: voter._id, election_address: voter.election_address },
                });
            } else {
                res.json({ status: 'error', message: 'Invalid credentials' });
            }
        } catch (err) {
            res.json({ status: 'error', message: err.message });
        }
    },

    getAll: async function (req, res) {
        try {
            const voters = await VoterModel.find({ election_address: req.body.election_address });
            const voterList = voters.map(v => ({ id: v._id, email: v.email }));
            res.json({
                status: 'success',
                message: 'Voters retrieved',
                data: { voters: voterList },
                count: voterList.length,
            });
        } catch (err) {
            res.json({ status: 'error', message: err.message });
        }
    },

    resultMail: async function (req, res) {
        try {
            const { election_address, election_name, winner_candidate, candidate_email } = req.body;
            const voters = await VoterModel.find({ election_address });

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL,
                    pass: process.env.PASSWORD,
                },
            });

            // 1. Send to all voters
            const voterMailPromises = voters.map(voter => {
                const mailOptions = {
                    from: process.env.EMAIL,
                    to: voter.email,
                    subject: `${election_name} Results`,
                    html: `The results of <b>${election_name}</b> are out.<br>The winner is: <b>${winner_candidate}</b>.`,
                };
                return transporter.sendMail(mailOptions).catch(e => console.error(`Failed to email voter ${voter.email}:`, e));
            });

            // 2. Send to winner candidate (if available)
            let winnerMailPromise = Promise.resolve();
            if (candidate_email) {
                winnerMailPromise = transporter.sendMail({
                    from: process.env.EMAIL,
                    to: candidate_email,
                    subject: `${election_name} Results - Congratulations!`,
                    html: `Congratulations! You have won the <b>${election_name}</b> election.`,
                }).catch(e => console.error(`Failed to email winner ${candidate_email}:`, e));
            }

            await Promise.all([...voterMailPromises, winnerMailPromise]);

            res.json({ status: 'success', message: 'Result emails sent to voters successfully!' });
        } catch (err) {
            console.error('Result Mail Error:', err);
            res.json({ status: 'error', message: 'Failed to send result emails: ' + err.message });
        }
    },

    deleteById: async function (req, res) {
        try {
            await VoterModel.findByIdAndDelete(req.params.voterId);
            res.json({ status: 'success', message: 'Voter removed successfully' });
        } catch (err) {
            res.json({ status: 'error', message: err.message });
        }
    },

    updateById: async function (req, res) {
        try {
            const updateData = { ...req.body };
            // If updating password, it should be hashed (assuming pre-save hook handles it if using save(), 
            // but findByIdAndUpdate might bypass hooks depending on config. 
            // Setting it directly for now).
            const voter = await VoterModel.findByIdAndUpdate(req.params.voterId, updateData, { new: true });
            res.json({ status: 'success', message: 'Voter updated successfully', data: voter });
        } catch (err) {
            res.json({ status: 'error', message: err.message });
        }
    },
};

