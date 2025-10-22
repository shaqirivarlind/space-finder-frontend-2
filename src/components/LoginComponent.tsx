import type {AuthService} from '../services/AuthService.ts'
import {type SyntheticEvent, useState} from 'react'
import {Navigate} from 'react-router-dom'

type LoginProps = {
  authService: AuthService;
  setUserNameCb: (userName: string) => void;
}

export default function LoginComponent({ authService, setUserNameCb }: LoginProps) {
  const [userName, setUserName] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);

  const handleLogin = async (event :SyntheticEvent) => {
    event.preventDefault()
    if (userName && password) {
      const loginResponse = await authService.login(userName, password);
      const userName2 = authService.getUserName();
      if (userName2) {
        setUserNameCb(userName2);
      }
      if (loginResponse) {
        setLoginSuccess(true);
      } else {
        setErrorMessage("invalid credetials");
      }
    } else {
      setErrorMessage("please enter username and password");
    }
  }

  function renderLoginResiult() {
    if (errorMessage) {
    return <label>{errorMessage}</label>};
  }

  return (
    <div role="main">
      {loginSuccess && <Navigate to="/profile" replace={true} />}
      <h2>Please Login</h2>
      <form onSubmit={handleLogin}>
        <label>User Name</label>
        <input type="text" value={userName} onChange={e => setUserName(e.target.value)} />
        <br />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <br />
        <input type="submit" value="Login" />
      </form>
      <br />
      {renderLoginResiult()}
    </div>
  );
}
