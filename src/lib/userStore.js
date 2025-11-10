import { create } from "zustand";
import { doc, getDoc} from "firebase/firestore";
import { db } from "./firebase";

export const useUserStore = create((set) => ({
    currentUser: null,
    setCurrentUser: (user) => set({ currentUser: user }), 
    isLoading: true, //true until end of fetching operation
    fetchUserInfo: async (uid) =>{ //get userID and update state, fetch everything from db
        if(!uid) return set({currentUser:null, isLoading:false }); //no uid (logged out)

        try{
            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc (docRef);

            if(docSnap.exists()) { //update using this info
                set({ currentUser: docSnap.data(), isLoading:false});
            } else { //if no user
                set({ currentUser:null, isLoading:false});
            }

        }catch(err){
            console.log(err)
            return set({currentUser:null, isLoading:false });
        }
    }
}));