/**
 * Persistent top navigation bar shown on every page: a brand link back to
 * Home, plus links to the other top-level screens. Highlights whichever
 * page is currently active.
 */
import { NavLink } from 'react-router-dom';

/**
 * @param {object} props
 * @param {boolean} [props.isActive] - Whether this NavLink matches the current route.
 * @returns {string} The className to apply.
 */
function linkClassName({ isActive }) {
  return `nav-bar__link${isActive ? ' nav-bar__link--active' : ''}`;
}

/**
 * @returns {JSX.Element} The navigation bar.
 */
export default function NavBar() {
  return (
    <nav className="nav-bar" aria-label="Main">
      <NavLink to="/" end className="nav-bar__brand">
        <img src="/favicon.png" alt="" className="nav-bar__logo" />
        Cloudburst
      </NavLink>
      <div className="nav-bar__links">
        <NavLink to="/" end className={linkClassName}>
          Home
        </NavLink>
        <NavLink to="/editor" className={linkClassName}>
          Editor
        </NavLink>
      </div>
    </nav>
  );
}
