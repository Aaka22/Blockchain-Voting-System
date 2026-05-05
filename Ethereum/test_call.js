require('dotenv').config({ path: __dirname + '/../.env' });
const Web3 = require('web3');
const eF = require('./Build/ElectionFact.json');
const web3 = new Web3(process.env.INFURA_URL);

const check = async () => {
    const addr = '0x4a1956a0C6D34fCAb7f520bf422F56E18c6E6390';
    const email = 'test@example.com'; // or whatever email they used
    const instance = new web3.eth.Contract(JSON.parse(eF.interface), addr);
	try {
        const result = await instance.methods.getDeployedElection(email).call();
        console.log('Result from blockchain:', result);
    } catch (e) {
        console.error('Blockchain call failed on server:', e.message);
    }
    process.exit(0);
};
check();
