import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

// Define the mapping from role to their respective paths
export const roleToPathMap: Record<string, string> = {
  Customer: '/userhome',
  Business: '/businhome',
  ScrapDealer: '/scraphome',
  Admin: '/adminhome',
};

// Function to redirect based on role
export const redirectToRolePage = (role: string, router: any) => {
  let path = '/userhome'; // Default path

  switch (role) {
    case 'Customer':
      path = '/userhome'; // Already handled by default
      break;
    case 'Business':
      path = '/businhome';
      break;
    case 'ScrapDealer': // Assuming 'Dealer' in your select maps to 'ScrapDealer' role
      path = '/scraphome';
      break;
    case 'Admin':
      path = '/adminhome';
      break;
    default:
      console.warn(`Unknown role: ${role}. Redirecting to default userhome.`);
      path = '/userhome';
      break;
  }
  router.push(path);
};

// Define a type for user data to be stored
interface UserData {
  username: string;
  role: string;
  // Add any other user properties you want to store, e.g., token
  // token?: string;
}

// Function to store user data in localStorage
export const storeUserData = (user: UserData) => {
  try {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } catch (error) {
    console.error('Error storing user data in localStorage:', error);
  }
};

// Function to retrieve user data from localStorage
export const getUserData = (): UserData | null => {
  try {
    const userDataString = localStorage.getItem('currentUser');
    if (userDataString) {
      return JSON.parse(userDataString);
    }
  } catch (error) {
    console.error('Error retrieving user data from localStorage:', error);
  }
  return null;
};

// Function to clear user data from localStorage (e.g., on logout)
export const clearUserData = () => {
  try {
    localStorage.removeItem('currentUser');
  } catch (error) {
    console.error('Error clearing user data from localStorage:', error);
  }
};