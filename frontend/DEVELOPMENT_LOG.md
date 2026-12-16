# Development Log

## Done
- Full MVP frontend: auth, protected routes, CRUD for projects and resources, dependency add/delete, risk assessment view
- Loading, error and empty states on every data page
- Mock backend behind a single service switch
- Production build verified

## Pending
- [ ] Build Express API and MongoDB models matching the contract in README.md
- [ ] Set VITE_USE_MOCK=false, point VITE_API_URL at the API, delete mockService.js
- [ ] Decide on JWT storage (localStorage now; httpOnly cookie is safer)
- [ ] Real risk scoring on the backend (the mock rules are placeholders)
- [ ] Manual browser pass of every route and form once the API is live
- [ ] Add edit for dependencies if needed (currently add/delete only)
- [ ] Automated tests
