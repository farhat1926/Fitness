import {createContext, useContext, useEffect, useState} from "react";
import { initialState, type ActivityEntry, type FoodEntry, type User, type Credentials } from "../types";
import { useNavigate } from "react-router-dom";
import mockApi from "../assets/mockApi";
import api from "../configs/api";
import { toast } from "react-hot-toast/headless";

const AppContext = createContext(initialState);

export const AppProvider = ({children} : {children: React.ReactNode}) => {

    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [isUserFetched, setIsUserFetched] = useState(localStorage.getItem("token") ? false : true);
    const [onboardingCompleted, setOnboardingCompleted] = useState(false);
    const [allActivityLogs, setAllActivityLogs] = useState<ActivityEntry[]>([]);
    const [allFoodLogs, setAllFoodLogs] = useState<FoodEntry[]>([]);

    const signup = async (credentials: Credentials)=>{
        try{
            const {data} = await api.post('/api/auth/local/register', credentials);
        setUser({...data.user, token:data.jwt});
        if(data?.user?.age && data?.user?.weight && data?.user?.goal){
            setOnboardingCompleted(true);
        }
        localStorage.setItem("token", data.jwt);
        api.defaults.headers.common['Authorization'] = `Bearer ${data}`;
        } catch(error: any){
            console.log(error)
            toast.error(error?.response?.data?.error?.message || "Error occurred while signing up");
        }
    }

    const login = async (credentials: Credentials)=>{
        try{
            const {data} = await api.post('/api/auth/local', {identifier: credentials.email, password: credentials.password});
        
        setUser({...data.user, token:data.jwt});
        if(data?.user?.age && data?.user?.weight && data?.user?.goal){
            setOnboardingCompleted(true);
        }
        localStorage.setItem("token", data.jwt);
        api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`;
        }catch(error: any){
            console.log(error)
            toast.error(error?.response?.data?.error?.message || "Error occurred while signing up");
        }
    }

    const fetchUser = async (token: string)=>{

        try{
            const {data} = await api.get('/api/users/me', {headers:{Authorization: `Bearer ${token}`}})

        setUser({...data, token});
        if(data?.age && data?.weight && data?.goal){
            setOnboardingCompleted(true);
        }
        api.defaults.headers.common['Authorization'] = `Bearer ${data.jwt}`;
        }catch(error: any){
            console.log(error)
            toast.error(error?.response?.data?.error?.message || "Error occurred while fetching user");
        }
        setIsUserFetched(true);
    }

    const fetchFoodLogs = async (token: string) => {
  try {
    const { data } = await api.get("/api/food-logs", {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("Food logs response:", data);

    const logs = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    setAllFoodLogs(logs);
  } catch (error: any) {
    console.error("Error fetching food logs:", error);
    toast.error(
      error?.response?.data?.error?.message ||
        "Error occurred while fetching food logs"
    );
  }
};

    const logout = ()=>{
        localStorage.removeItem("token");
        setUser(null)
        setOnboardingCompleted(false)
        api.defaults.headers.common['Authorization'] = '';
        navigate('/')
    }

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(token){
            (async ()=>{
                await fetchUser(token);
                await fetchFoodLogs(token);
                await fetchActivityLogs(token);
            })()
        }else{
            setIsUserFetched(true);
        }
    }, [])

    const fetchActivityLogs = async (token: string) => {
  try {
    const { data } = await api.get("/api/activity-logs", {
      headers: { Authorization: `Bearer ${token}` },
    });

    console.log("Activity logs response:", data);

    const logs = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    setAllActivityLogs(logs);
  } catch (error: any) {
    console.error("Error fetching activity logs:", error);
    toast.error(
      error?.response?.data?.error?.message ||
        "Error occurred while fetching activity logs"
    );
  }
};

    const value = {
        user, fetchUser,
        signup,login,logout, 
        setUser,
        navigate,
        isUserFetched,
        setIsUserFetched,
        onboardingCompleted,
        setOnboardingCompleted,
        allFoodLogs,
        setAllFoodLogs,
        allActivityLogs,
        setAllActivityLogs
    };

    return <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
};

export const useAppContext = () => useContext(AppContext);