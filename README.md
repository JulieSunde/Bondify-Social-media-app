# Bondify

## Project Goal

To apply JavaScript techniques to implement the front-end functionality for a social media application using the Noroff Social API.

## Project Management

This project is managed using GitHub Projects. You can view the task board here:

[JS2 Social Media App](https://github.com/users/JulieKristoffersen/projects/1)

## User Stories

- Users with an `@noroff.no` or `@stud.noroff.no` email address can register a profile.
- Registered users can log in.
- Authenticated users can create a blog entry.
- Users can view a post content feed.
- Users can filter the post content feed.
- Users can search the post content feed.
- Users can view a post by ID.
- Users can create a post.
- Users can update a post.
- Users can delete a post.

## Setup

Clone this repository and install the dependencies:

```bash
npm install
```

For development with the CSS framework, run:

```bash
npm run css-framework
```

## API

This project uses the Noroff Social API V2.

API documentation and endpoints can be found here:

https://noroff.dev/api/social

The API requires both a JWT token and an API key for social endpoints. Users must register an account and log in to receive a JWT token. An API key must also be created according to the API documentation.

The API supports the HTTP methods GET, POST, PUT, and DELETE for fetching, creating, updating, and deleting social media posts.

## Usage

- Register using a valid Noroff email address (`@noroff.no` or `@stud.noroff.no`).
- Log in to receive a JWT token and API key, which are stored in localStorage.
- View the post feed with filtering and searching features.
- Create, update, and delete posts after authentication.
- Manage your own posts from the profile page, including editing and deleting posts.

## Code Documentation

This project uses JSDoc to document functions.

## Additional Notes

- localStorage is used to store JWT tokens and API keys.
- Responsive design is implemented using a CSS framework.
- Error handling is included to inform users when operations fail.

