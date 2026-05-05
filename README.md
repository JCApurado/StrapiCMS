# 🚀 Getting started with Strapi

Strapi comes with a full featured [Command Line Interface](https://docs.strapi.io/dev-docs/cli) (CLI) which lets you scaffold and manage your project in seconds.

### `develop`

Start your Strapi application with autoReload enabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-develop)

```
npm run develop
# or
yarn develop
```

### `start`

Start your Strapi application with autoReload disabled. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-start)

```
npm run start
# or
yarn start
```

### `build`

Build your admin panel. [Learn more](https://docs.strapi.io/dev-docs/cli#strapi-build)

```
npm run build
# or
yarn build
```

## ⚙️ Deployment

Strapi gives you many possible deployment options for your project including [Strapi Cloud](https://cloud.strapi.io). Browse the [deployment section of the documentation](https://docs.strapi.io/dev-docs/deployment) to find the best solution for your use case.

```
yarn strapi deploy
```

### Deploying to Strapi Cloud (quick checklist)

- Ensure the following environment variables are set in your Strapi Cloud project (Project > Settings > Environment variables):
	- `APP_KEYS` (comma-separated signing keys)
	- `ADMIN_JWT_SECRET`
	- `API_TOKEN_SALT`
	- `TRANSFER_TOKEN_SALT`
	- `ENCRYPTION_KEY`
	- `DATABASE_CLIENT` and `DATABASE_URL` (or the provider-specific DB vars) if you use Postgres/MySQL

- The app includes a runtime validator (src/validateEnv.js) that will fail-fast with a clear error if any of the above are missing or left as placeholders. This makes deployment errors visible in logs instead of showing a 504 Gateway Time-out.

Quick local secret generation example (do not commit these values):

```powershell
# generate example secrets on Windows (PowerShell)
$appKeys = [Convert]::ToBase64String((New-Object Byte[] 32 | ForEach-Object {Get-Random -Maximum 256}))
Write-Output "APP_KEYS=$appKeys"
Write-Output "ADMIN_JWT_SECRET=$(New-Guid)"
Write-Output "API_TOKEN_SALT=$(New-Guid)"
Write-Output "TRANSFER_TOKEN_SALT=$(New-Guid)"
Write-Output "ENCRYPTION_KEY=$(New-Guid)"
```


## 📚 Learn more

- [Resource center](https://strapi.io/resource-center) - Strapi resource center.
- [Strapi documentation](https://docs.strapi.io) - Official Strapi documentation.
- [Strapi tutorials](https://strapi.io/tutorials) - List of tutorials made by the core team and the community.
- [Strapi blog](https://strapi.io/blog) - Official Strapi blog containing articles made by the Strapi team and the community.
- [Changelog](https://strapi.io/changelog) - Find out about the Strapi product updates, new features and general improvements.

Feel free to check out the [Strapi GitHub repository](https://github.com/strapi/strapi). Your feedback and contributions are welcome!

## ✨ Community

- [Discord](https://discord.strapi.io) - Come chat with the Strapi community including the core team.
- [Forum](https://forum.strapi.io/) - Place to discuss, ask questions and find answers, show your Strapi project and get feedback or just talk with other Community members.
- [Awesome Strapi](https://github.com/strapi/awesome-strapi) - A curated list of awesome things related to Strapi.

---

<sub>🤫 Psst! [Strapi is hiring](https://strapi.io/careers).</sub>
