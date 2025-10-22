import { Amplify } from 'aws-amplify';
// @ts-ignore
import { fetchAuthSession, signIn } from '@aws-amplify/auth'
import type { SignInOutput } from '@aws-amplify/auth';
import { AuthStack } from '../../../space-finder/output.json';
import {fromCognitoIdentityPool} from '@aws-sdk/credential-providers'
import {CognitoIdentityClient} from '@aws-sdk/client-cognito-identity'

// @ts-ignore
const awsRegion = "eu-central-1";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: AuthStack.SpaceUserPoolID,
      userPoolClientId: AuthStack.SpaceUserPoolClientId,
      identityPoolId: AuthStack.SpaceIdentityPoolID,
    }
  }
});

export class AuthService {
  private user: SignInOutput | undefined;
// @ts-ignore
  private userName: string = '';
  // private jwtToken: string | undefined;
  public jwtToken: string | undefined;
  private temporaryCredentials: Object | undefined;

  public isAuthorized(){
    if (this.user) {
      return true;
    }
    return false;
  }

  public async login(userName: string, password: string): Promise<Object | undefined> {
    try {
      const signInOutput = await signIn({ username: userName, password, options: { authFlowType: 'USER_PASSWORD_AUTH' } });
      this.user = signInOutput;
      this.userName = userName;
      await this.generateIdToken();

      return this.user;
    } catch (error) {
      console.log(error)

      return undefined;
    }
  }

  public async getTemporaryCredentials(){
    if (this.temporaryCredentials) {
      return this.temporaryCredentials
    }
    this.temporaryCredentials = await this.generateTempCredentials()
    return this.temporaryCredentials;
  }

  private async generateTempCredentials(){
    const cognitoIdentityPool = `cognito-idp.${awsRegion}.amazonaws.com/${AuthStack.SpaceUserPoolID}`;
    const cognitoIdentity = new CognitoIdentityClient({
      credentials: fromCognitoIdentityPool({
        clientConfig: {
          region: awsRegion
        },
        identityPoolId: AuthStack.SpaceIdentityPoolID,
        logins: {
          [cognitoIdentityPool]: this.jwtToken!
        }
      })
    });
    const credentials = await cognitoIdentity.config.credentials();
    return credentials
  }

  private async generateIdToken() {
    this.jwtToken = (await fetchAuthSession()).tokens?.idToken?.toString()
  }

  public getJwtToken() {
    return this.jwtToken;
  }

  public getUserName() {
    return 'test-user'
  }
}