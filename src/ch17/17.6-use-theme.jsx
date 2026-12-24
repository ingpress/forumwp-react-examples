// @id 17.6
// @title The real ForumWP's useTheme hook
// @section 17.7
// app/portal/hooks/useTheme.js
import { useState, useEffect } from '@wordpress/element';

const KEY = 'forumwp-theme';

const read = () => {
	try {
		return window.localStorage.getItem( KEY );
	} catch {
		return null;
	}
};

const resolve = ( theme ) => {
	if ( theme !== 'auto' ) {
		return theme;
	}
	return window.matchMedia( '(prefers-color-scheme: dark)' ).matches
		? 'dark'
		: 'light';
};

const useTheme = ( { default: siteDefault, allowSwitch } ) => {
	const [ theme, setChosen ] = useState( () =>
		allowSwitch ? read() || siteDefault : siteDefault
	);
	// Follows the device while on "auto" (it may turn dark in the evening).
	const [ , redraw ] = useState( 0 );

	useEffect( () => {
		document.body.dataset.theme = resolve( theme );
	} );

	useEffect( () => {
		if ( theme !== 'auto' ) {
			return;
		}
		const query = window.matchMedia( '(prefers-color-scheme: dark)' );
		const changed = () => redraw( ( n ) => n + 1 );
		query.addEventListener?.( 'change', changed );

		return () => query.removeEventListener?.( 'change', changed );
	}, [ theme ] );

	// Only a member's own choice is kept in the browser: the site's default isn't.
	const setTheme = ( next ) => {
		setChosen( next );
		try {
			window.localStorage.setItem( KEY, next );
		} catch {}
	};

	return [ theme, setTheme ];
};

// Added so this runs on its own: the settings PHP would print, a little CSS for
// data-theme="dark", and a switcher that uses the hook (17.5's array form).
import { createRoot } from '@wordpress/element';
import { Button } from '@wordpress/components';

document.head.insertAdjacentHTML('beforeend', `<style>
  body[data-theme="dark"] { background: #1e1e1e; color: #f0f0f0; }
</style>`);

const themeSettings = { default: 'auto', allowSwitch: true };

const ThemeSwitcher = () => {
const [mode, setMode] = useTheme(themeSettings);   // same hook, names of your choosing
  return (
    <p>
      Theme: <strong>{mode}</strong> (body has data-theme="{resolve(mode)}"){' '}
      {['light', 'dark', 'auto'].map((value) => (
        <Button key={value} variant="secondary" isPressed={mode === value} onClick={() => setMode(value)}>
          {value}
        </Button>
      ))}
    </p>
  );
};

createRoot(document.getElementById('forumwp-root')).render(<ThemeSwitcher />);
