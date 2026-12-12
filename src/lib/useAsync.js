import { useEffect, useState } from 'react';
export function useAsync(fn, deps) {
    const [state, setState] = useState({ data: undefined, error: null, loading: true });
    useEffect(() => {
        let alive = true;
        setState({ data: undefined, error: null, loading: true });
        fn().then((data) => alive && setState({ data, error: null, loading: false }), (error) => alive && setState({ data: undefined, error, loading: false }));
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
    return state;
}
