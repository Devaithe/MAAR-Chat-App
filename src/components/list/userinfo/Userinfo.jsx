import "./userinfo.css"
import { useUserStore } from "../../../lib/userStore";

const Userinfo = () => {

  const {currentUser, isLoading, fetchUserInfo} = useUserStore() 
  return (
    <div className="userinfo">
      
      <div className="user">
        <img src="./avatar.png" alt="avatar" />
        <h2>{currentUser.username}</h2>
      </div>
      
    </div> 
  )
}

export default Userinfo
