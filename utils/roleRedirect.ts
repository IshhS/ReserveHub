export function getRedirectPath(role: string): string {
  switch (role.toLowerCase()) {
    case 'customer':
      return '/userhome'; // Corrected path: should be just '/userhome'
    case 'dealer':
      return '/scraphome';
    case 'business':
      return '/businhome';
    case 'ngo':
      return '/ngohome';
    case 'admin':
      return '/adminhome';
    default:
      return '/';
  }
}