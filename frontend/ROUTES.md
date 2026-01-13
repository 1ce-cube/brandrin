# How to Access Pages in the React Application

## Service Page Access

The service page (converted from `service-page.html`) is accessible in multiple ways:

### 1. Direct URL Access

Once your dev server is running (`npm run dev`), you can access the service page directly:

**Base Service Page:**
```
http://localhost:3000/service
```

**Service with Slug (recommended):**
```
http://localhost:3000/service/logo-design
http://localhost:3000/service/brand-identity
http://localhost:3000/service/illustration-art
http://localhost:3000/service/website-development
http://localhost:3000/service/app-development
http://localhost:3000/service/digital-marketing
http://localhost:3000/service/animation-video
```

### 2. Navigation from Home Page

**Option A: Click Service Cards**
- Go to the home page (`http://localhost:3000`)
- Scroll to the "Our Services" section
- Click "Learn More" on any service card
- This will take you to `/service/[service-slug]`

**Option B: Use Navigation Menu**
- Click on any service in the header navigation menu
- This will navigate to the service page

### 3. Programmatic Navigation (for developers)

If you want to navigate programmatically in code:

```tsx
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()
navigate('/service/logo-design')
```

Or using Link component:

```tsx
import { Link } from 'react-router-dom'

<Link to="/service/logo-design">Go to Service</Link>
```

## Available Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Home | Main landing page (index.html) |
| `/service` | ServicePage | Service page (service-page.html) |
| `/service/:serviceSlug` | ServicePage | Service page with specific service slug |

## Service Slugs

The following service slugs are configured in `src/data/services.json`:

- `brand-identity`
- `illustration-art`
- `website-development`
- `app-development`
- `digital-marketing`
- `animation-video`

## Testing the Routes

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

3. **Test direct access:**
   Type `http://localhost:3000/service` in the address bar

4. **Test navigation:**
   Click on any "Learn More" button on the home page

## Notes

- The service page component (`ServicePage`) is the same regardless of the slug
- The slug is optional - `/service` and `/service/anything` both work
- All routes work with browser back/forward buttons (SPA behavior)
- Direct URL access works (you can bookmark or share URLs)

