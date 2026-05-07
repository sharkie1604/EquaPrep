//Bouncer logic starts here. if a user types in the direct url of the dashboard page
    //or any other page without log in, they should be redirected to the login page.
    //and vice versa, if an already logged in user wants to access the login page
    //or the landing page, we redirect them to their dashboard.

    const existingUserString=localStorage.getItem('user');
    const currentPage = window.location.pathname;
    const isPublicPage=currentPage.endsWith("index.html")||currentPage.endsWith('auth.html')||currentPage === '/';
    if(existingUserString && isPublicPage)
    {
        console.log("User already logged in. Moved to dashboard");
        window.location.href="dashboard.html";
    }
    else if(!existingUserString && !isPublicPage)
    {
        console.log("User not logged in, sent to login page");
        window.location.href="index.html";

    }