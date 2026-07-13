// The set of "logged-in" identities the fake-login form accepts. Each entry
// is a self-contained identity we pass into DevRev's auth-tokens.create as
// rev_info — `ref` is what DevRev matches against the Rev User's external_ref.
//
// For the demo we ship exactly one user, already present in the DevRev tenant
// and attached to a Rev Org. Adding another demo user is a matter of appending
// an entry here and offering it in the login form.
module.exports = [
  {
    ref: 'maya.chen@northwind.example',
    email: 'maya.chen@northwind.example',
    displayName: 'Maya Chen',
  },
];
