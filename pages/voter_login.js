import React, { Component } from 'react';
import { Button, Form, Grid, Header, Image, Message, Segment } from 'semantic-ui-react';
import Cookies from 'js-cookie';
import Router from 'next/router';
import { Helmet } from 'react-helmet';

class LoginForm extends Component {
	state = {
		election_address: '',
		mounted: false
	};

	componentDidMount() {
		this.setState({ mounted: true });
	}


	LoginForm = () => (
		<div className="login-form">
			<style JSX>{`
                .login-form {
                    width:100%;
                    height:100%;
                    position:absolute;
                    background: url('/static/blockchain.jpg') no-repeat;
                } 
              `}</style>

			<Grid textAlign="center" style={{ height: '100%' }} verticalAlign="middle">
				<Grid.Column style={{ maxWidth: 380 }}>
					<Form size="large">
						<Segment>
							<Header as="h2" color="black" textAlign="center" style={{ marginTop: 10 }}>
								Login
							</Header>
							<Form.Input
								fluid
								icon="user"
								iconPosition="left"
								placeholder="Email"
								style={{ padding: 5 }}
								id="signin_email"
							/>
							<Form.Input
								style={{ padding: 5 }}
								fluid
								id="signin_password"
								icon="lock"
								iconPosition="left"
								placeholder="Password"
								type="password"
							/>

							<Button color="blue" fluid size="large" style={{ marginBottom: 15 }} onClick={this.signin}>
								Submit
							</Button>
						</Segment>
					</Form>
				</Grid.Column>
			</Grid>
		</div>
	);
	signin = async (event) => {
		event.preventDefault();
		const email = document.getElementById('signin_email').value;
		const password = document.getElementById('signin_password').value;

		try {
			const response = await fetch('/voter/authenticate', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded',
				},
				body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
			});

			const responseObj = await response.json();
			if (responseObj.status === 'success') {
				Cookies.set('voter_email', encodeURI(email));
				Cookies.set('address', encodeURI(responseObj.data.election_address));
				Router.push(`/election/${responseObj.data.election_address}/vote`);
			} else {
				alert(responseObj.message);
			}
		} catch (err) {
			console.error(err);
			alert('Error during voter sign-in');
		}
	};

	render() {
		if (!this.state.mounted) return null;
		return (
			<div>
				<link rel="stylesheet" href="//cdn.jsdelivr.net/npm/semantic-ui@2.4.2/dist/semantic.min.css" />
				<Helmet>
					<title>Voter login</title>
					<link rel="shortcut icon" type="image/x-icon" href="../../static/logo3.png" />
				</Helmet>
				{this.LoginForm()}
			</div>
		);
	}
}

export default LoginForm;
