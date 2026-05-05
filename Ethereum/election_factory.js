import web3 from './web3';
import ElectionFactory from './Build/ElectionFact.json';

const instance = new web3.eth.Contract(
	JSON.parse(ElectionFactory.interface),
    '0x4a1956a0C6D34fCAb7f520bf422F56E18c6E6390'
);

export default instance;