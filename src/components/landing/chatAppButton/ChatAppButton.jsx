import "./chatAppButton.css";
import { Link } from 'react-router-dom';


const ChatAppButton = () => {
    return (
        <div className="chatAppButton">
        
        <Link to="/chatapp">
        <button >Chat-App</button>
        </Link>


        </div>
    );
}

export default ChatAppButton