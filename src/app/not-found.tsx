import SiteLayout from './(site)/layout';
import SiteNotFound from './(site)/not-found';

/** Unmatched URLs land here (outside the (site) group), so wrap the branded 404 in the site chrome. */
export default function NotFound() {
  return <SiteLayout><SiteNotFound /></SiteLayout>;
}
