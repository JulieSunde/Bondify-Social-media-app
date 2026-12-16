# Bondify – Social Media Application

Bondify is a social media application built as part of the Noroff Front-End Development CSS Frameworks coursework.

The application allows users to register, log in, browse a social media feed, search and filter posts, and manage their own posts.

**Live Demo:** https://css-framework-jnk.netlify.app/

## Project Goal

The goal of this project was to build a responsive social media application using a CSS framework and JavaScript, while integrating the Noroff Social API.

## Features

### User Authentication
- Register with a valid `@noroff.no` or `@stud.noroff.no` email address.
- Log in to an existing account.
- Receive and store authentication credentials.
- Access authenticated features.

### Social Media Feed
- Browse posts in a content feed.
- Search for posts.
- Filter the content feed.
- View individual posts by ID.

### Post Management
Authenticated users can:
- Create new posts.
- Edit their own posts.
- Delete their own posts.
- Manage their posts from the profile page.

### Responsive Design
The application uses a CSS framework to provide a responsive layout across different screen sizes.

### Error Handling
The application includes error handling to provide feedback when operations fail.

## Technologies

- HTML
- CSS
- JavaScript
- CSS framework
- Noroff Social API V2
- localStorage
- JSDoc
- GitHub Projects

## API

This project uses the Noroff Social API V2.

API documentation:

https://noroff.dev/api/social

The API supports GET, POST, PUT, and DELETE requests for retrieving and managing social media posts.

Authenticated social endpoints require a JWT token and an API key.

## Getting Started

Make sure Node.js and npm are installed.

Clone the repository and install the dependencies:

```bash
npm install
```

For development with the CSS framework, run:

```bash
npm run css-framework
```

## Usage

1. Register using a valid Noroff email address.
2. Log in to receive authentication credentials.
3. Browse the social media feed.
4. Search or filter posts.
5. Open individual posts.
6. Create new posts when authenticated.
7. Manage your own posts from the profile page.

## Project Management

The project was managed using GitHub Projects.

[View the JS2 Social Media App project board](https://github.com/users/JulieKristoffersen/projects/1)

## Code Documentation

JSDoc is used to document functions and improve code readability.

## Additional Notes

- `localStorage` is used to store JWT tokens and API keys.
- Responsive design is implemented using a CSS framework.
- Error handling provides feedback when API operations fail.

## Author

Created as part of the Noroff Front-End Development CSS Frameworks coursework.

## License

This project was created for educational purposes.
