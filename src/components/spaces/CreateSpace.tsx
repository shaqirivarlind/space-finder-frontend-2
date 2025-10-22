import {type SyntheticEvent, useState} from 'react'
import {DataService} from '../../services/DataService'
import {NavLink} from 'react-router-dom'

type CreateSpaceProps = {
  dataService: DataService
}

type CustomEvent = {
  target: HTMLInputElement
}

export default function CreateSpace({dataService}: CreateSpaceProps) {
  const [name, setName] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [photo, setPhoto] = useState<File | undefined>();
  const [actionResult, setActionResult] = useState<string>("");

  const handleSubmit = async (event: SyntheticEvent) => {
    event.preventDefault();
    if (name && location) {
      const id = await dataService.createSpace(name, location, photo);
      setActionResult('Created space with id ' + id);
      setName('')
      setLocation('');
    } else {
      setActionResult('Please enter name and location');
    }
  }

  function setPhotoUrl(event: CustomEvent) {
    if (event.target.files && event.target.files[0]) {
      setPhoto(event.target.files[0]);
    }
  }

  function renderPhoto() {
    if (photo) {
      const localPhotoUrl = URL.createObjectURL(photo);
      return <img src={localPhotoUrl} alt="photo" style={{maxWidth: "200px"}}/>
    }
  }

  function renderForm() {
    if (!dataService.isAuthorized()) {
      return <NavLink to="/login">Please login to create a space</NavLink>
    }
    return (
      <form onSubmit={handleSubmit}>
        <label>Name</label><br/>
        <input type="text" value={name} onChange={e => setName(e.target.value)}/><br/>
        <label>Location: </label><br/>
        <input type="text" value={location} onChange={e => setLocation(e.target.value)}/><br/>
        <label>Photo: </label><br/>
        <input type={"file"} onChange={(e) => setPhotoUrl(e)}/><br/>
        {renderPhoto()} <br/>
        <input type="submit" value="Create Space"/>
      </form>
    )
  }

  return <div>
    {renderForm()}
    {actionResult ? <h3>{actionResult}</h3> : undefined}
  </div>
}
