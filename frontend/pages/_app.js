import '../styles/globals.css'
import { Toaster } from 'react-hot-toast'

export default function App({ Component, pageProps }) {
    return (
        <>
            <div className="scanline" />
            <Toaster
                position="top-right"
                toastOptions={{
                    style: {
                        background: '#0a1628',
                        color: '#00d4ff',
                        border: '1px solid rgba(0,212,255,0.3)',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                    },
                }}
            />
            <Component {...pageProps} />
        </>
    )
}
