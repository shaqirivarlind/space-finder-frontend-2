import './App.css'
import {useState} from 'react'
import {createBrowserRouter, Outlet, RouterProvider} from 'react-router-dom'
import NavBar from './components/NavBar.tsx'
import LoginComponent from './components/LoginComponent.tsx'
import {AuthService} from './services/AuthService.ts'
import {DataService} from './services/DataService.tsx'
import CreateSpace from './components/spaces/CreateSpace.tsx'
import Spaces from './components/spaces/Spaces.tsx'

const authService = new AuthService();
const dataService = new DataService(authService);

function App() {

  const [userName, setUserName] = useState<string | undefined>(undefined)

  const router = createBrowserRouter([
    {
      element: (
        <>
          <NavBar userName={userName} />
          <Outlet />
        </>
      ),
      children: [
        {path: '/', element: <div>Hello world!</div>},
        {path: '/login', element: <LoginComponent authService={authService} setUserNameCb={setUserName} />},
        {path: '/profile', element: <div>Profile page</div>},
        {path: '/createSpace', element: <CreateSpace dataService={dataService} />},
        {path: '/spaces', element: <Spaces dataService={dataService} />},
      ]
    }
  ])

  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
