import React, { useState, useEffect } from 'react';
import { Menu, Button, Icon } from 'semantic-ui-react';
import Cookies from 'js-cookie';
import web3 from '../Ethereum/web3';

export default props => {
	const [account, setAccount] = useState('');
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);

		async function loadAccount() {
			const accounts = await web3.eth.getAccounts();
			if (accounts.length > 0) {
				setAccount(accounts[0]);
			}
		}
		loadAccount();

		if (window.ethereum) {
			window.ethereum.on('accountsChanged', (accounts) => {
				setAccount(accounts[0] || '');
			});
		}
	}, []);

	const connectWallet = async () => {
		if (window.ethereum) {
			try {
				const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
				setAccount(accounts[0]);
			} catch (error) {
				console.error("User denied account access");
			}
		} else {
			alert("Please install MetaMask!");
		}
	};

	return (
		<div className="header">
			<style jsx>{`
				.header {
					z-index: 10;
				}
				.wallet-info {
					display: flex;
					align-items: center;
					gap: 10px;
					margin-right: 15px;
				}
				.address-badge {
					background: #f4f4f4;
					padding: 5px 10px;
					border-radius: 5px;
					font-family: monospace;
					font-size: 0.9em;
				}
			`}</style>
			<Menu secondary style={{ maxHeight: '60px', padding: '10px' }}>
				<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/semantic-ui@2.4.2/dist/semantic.min.css" />
				<Menu.Item
					name="BlockVotes"
					style={{ fontSize: '24px', fontWeight: 'bold', color: '#627eea' }}
				/>
				
				<Menu.Menu position="right">
					{account ? (
						<div className="wallet-info">
							<span className="address-badge">
								{account.substring(0, 6)}...{account.substring(account.length - 4)}
							</span>
							<Icon name="check circle" color="green" />
						</div>
					) : (
						<Menu.Item>
							<Button primary onClick={connectWallet} style={{ backgroundColor: '#627eea' }}>
								Connect Wallet
							</Button>
						</Menu.Item>
					)}
					
					<Menu.Item icon="user" />
					<Menu.Item style={{ paddingRight: '10px' }}>
						{mounted ? (Cookies.get('company_email') || Cookies.get('voter_email')) : ''}
					</Menu.Item>

				</Menu.Menu>
			</Menu>
			<hr />
			{props.children}
		</div>
	);
};

