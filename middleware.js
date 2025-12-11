module.exports.isLoggedIn=(req, res, next) =>{
    if (req.session.MemberID) {
        return next();
    }
    res.redirect('/');
}

 module.exports.isAdmin=(req, res, next)=>{
    if (req.isAuthenticated() && req.user.Role === "Admin") {
        return next();
    }
    res.status(403).send("Access Denied");
}
