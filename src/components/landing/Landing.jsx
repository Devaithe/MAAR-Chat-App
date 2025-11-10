import "./landing.css";
import CreateChat from "./createChat/CreateChat";
import ChatAppButton from "./chatAppButton/ChatAppButton"
import { auth } from "../../lib/firebase";
import { useUserStore } from "../../lib/userStore";
import Notification from "../notification/Notification";


const Landing = () => {

  const { currentUser } = useUserStore();

    return (
    <div className='landing'>

      <div className="top">
        <h1>Willkommen {currentUser.username}.</h1>
      </div>

      <div className="center">

        <div className="item">
        <h3>Chatte mit anderen Benutzern!</h3>
        <ChatAppButton/>
        </div>

        <div className="item">
        <h3>Hole dir Hilfe von unserem IT-Support.</h3>
        <CreateChat/>
        </div>
      </div>

      <div className="bottom">
        <button className="logout" onClick={()=> auth.signOut()}>Abmelden</button>
      </div>
      <Notification/>
    </div>

      
  )


}

export default Landing