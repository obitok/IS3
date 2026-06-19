# Guía de Despliegue - HUGUITO BEBIDAS

## Arquitectura del Sistema

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Frontend      │────▶│   Backend API   │────▶│     MySQL       │
│   (Next.js)     │     │   (Express.js)  │     │   (Database)    │
│   Vercel        │     │   Railway/VPS   │     │   PlanetScale   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

---

## Opción 1: Vercel + Railway + PlanetScale (Recomendado)

### Paso 1: Crear Base de Datos en PlanetScale

1. Ve a [planetscale.com](https://planetscale.com) y crea una cuenta
2. Crea una nueva base de datos llamada `huguito_bebidas`
3. Ve a "Connect" y copia la URL de conexión:
   ```
   mysql://user:password@host/huguito_bebidas?ssl={"rejectUnauthorized":true}
   ```

### Paso 2: Desplegar Backend en Railway

1. Ve a [railway.app](https://railway.app) y conecta tu GitHub
2. Crea un nuevo proyecto desde el repositorio
3. Selecciona la carpeta `backend/` como root
4. Agrega las variables de entorno:
   ```env
   DATABASE_URL=mysql://user:password@host/huguito_bebidas
   JWT_SECRET=tu-clave-secreta-muy-larga-32-caracteres
   PORT=3001
   NODE_ENV=production
   FRONTEND_URL=https://tu-app.vercel.app
   ```
5. Railway te dará una URL como: `https://huguito-api.railway.app`

### Paso 3: Desplegar Frontend en Vercel

1. Ve a [vercel.com](https://vercel.com) y conecta tu repositorio
2. En la configuración del proyecto, agrega:
   ```env
   NEXT_PUBLIC_API_URL=https://huguito-api.railway.app/api
   ```
3. Deploy!

---

## Opción 2: VPS (DigitalOcean, Linode, Hetzner)

### Requisitos del Servidor
- Ubuntu 22.04 LTS
- 2GB RAM mínimo
- Node.js 20+
- MySQL 8.0+
- Nginx
- PM2

### Paso 1: Configurar el Servidor

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar MySQL
sudo apt install mysql-server -y
sudo mysql_secure_installation

# Instalar Nginx
sudo apt install nginx -y

# Instalar PM2
sudo npm install -g pm2
```

### Paso 2: Configurar MySQL

```bash
sudo mysql

# Dentro de MySQL:
CREATE DATABASE huguito_bebidas;
CREATE USER 'huguito'@'localhost' IDENTIFIED BY 'TuPasswordSeguro123!';
GRANT ALL PRIVILEGES ON huguito_bebidas.* TO 'huguito'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Paso 3: Clonar y Configurar

```bash
# Clonar repositorio
cd /var/www
git clone https://github.com/tu-usuario/huguito-bebidas.git
cd huguito-bebidas

# Configurar Backend
cd backend
cp .env.example .env
nano .env  # Editar variables

npm install
npx prisma migrate deploy
npx prisma db seed
npm run build

# Iniciar con PM2
pm2 start dist/index.js --name "huguito-api"
pm2 save
pm2 startup

# Configurar Frontend
cd ../frontend
cp .env.example .env.local
nano .env.local  # Agregar NEXT_PUBLIC_API_URL

npm install
npm run build
pm2 start npm --name "huguito-web" -- start
```

### Paso 4: Configurar Nginx

```bash
sudo nano /etc/nginx/sites-available/huguito
```

```nginx
# API Backend
server {
    listen 80;
    server_name api.huguito.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}

# Frontend
server {
    listen 80;
    server_name huguito.com www.huguito.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/huguito /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Paso 5: SSL con Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d huguito.com -d www.huguito.com -d api.huguito.com
```

---

## Opción 3: Docker (Recomendado para portabilidad)

### Usar Docker Compose

```bash
# En la raíz del proyecto
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down
```

Los contenedores se configuran en `docker-compose.yml` incluido en el proyecto.

---

## Variables de Entorno Requeridas

### Backend (.env)
```env
# Base de datos
DATABASE_URL="mysql://user:password@localhost:3306/huguito_bebidas"

# JWT
JWT_SECRET="clave-secreta-muy-segura-de-al-menos-32-caracteres"
JWT_EXPIRES_IN="7d"

# Servidor
PORT=3001
NODE_ENV=production

# CORS
FRONTEND_URL="https://tu-dominio.com"
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="https://api.tu-dominio.com/api"
NEXT_PUBLIC_APP_NAME="HUGUITO BEBIDAS"
```

---

## Comandos Útiles

```bash
# Ejecutar migraciones
npx prisma migrate deploy

# Seed de datos iniciales (crea admin)
npx prisma db seed

# Ver base de datos
npx prisma studio

# Generar cliente Prisma
npx prisma generate

# Reiniciar servicios
pm2 restart all

# Ver logs
pm2 logs
```

---

## Usuarios por Defecto

Después del seed, estos usuarios están disponibles:

| Email | Password | Rol |
|-------|----------|-----|
| admin@huguito.com | admin123 | Administrador |
| vendedor@huguito.com | vendedor123 | Vendedor |
| cliente@huguito.com | cliente123 | Cliente |

**¡Cambia las contraseñas inmediatamente después del primer login!**

---

## Soporte

Para problemas de despliegue, revisa:
1. Logs del servidor: `pm2 logs`
2. Logs de Nginx: `sudo tail -f /var/log/nginx/error.log`
3. Estado de MySQL: `sudo systemctl status mysql`
