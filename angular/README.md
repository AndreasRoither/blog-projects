<a name="readme-top"></a>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <img src="../doc/img/1_donut.jpg" height="150">

  <h2 align="center">Blog</h2>

  <p align="center">
    Projects related to my personal blog
    <br />
    <br />
    Contains lots of fun things :)
    <br />
    <a href="https://blog.anro.dev"><strong>Check it out the blog »</strong></a>
    <br />
    <br />
  </p>
</div>

## About The Project

This is a basic Angular project to go along with my angular blog posts.

## Want to clone it?

- Clone the repository:
    ```bash
    git clone https://github.com/AndreasRoither/blog-projects.git blog-projects
    cd blog-projects
    ```

### Prerequisites

-   Install pnpm globally
    ```bash
    npm install --g pnpm
    ```
-   Setup Angular globally to use pnpm + disable analytics in angular (don't forget the global path in your environment variables)
    ```
    ng config -g cli.packageManager pnpm
    ng analytics disable
    ```
-   Check if everything is installed
    ```
    ng version
    echo Angular analytics info:
    ng analytics info
    echo Pnpm version: $(pnpm --version)
    ```

> 📝 Note: npm instead of pnpm can be used as well, just don't use both at the same time; also replace pnpm in the `scripts` section of the `package.json` file

### Setup project

After downloading the project, run following command in the project `root` directory:

```bash
pnpm i
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>


## Development server

To start a local development server, run:

```bash
pnpm start
```

The browser will automatically open at `http://localhost:4200/`. 

### Built With

-   [pnpm](https://pnpm.io/)
-   [Angular](https://angular.io/)
-   [TailwindCSS](https://tailwindcss.com/)
-   [DaisyUI](https://daisyui.com/)
-   [RXJS](https://rxjs.dev/)

<div align="center">
  Built With ❤️ and Tea 🍵
</div>

<p align="right">(<a href="#readme-top">back to top</a>)</p>
