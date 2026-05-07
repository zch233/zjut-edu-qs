import VitePluginCertificate from 'vite-plugin-mkcert';

export const configPluginCertificate = (): any =>
    VitePluginCertificate({
        source: 'coding',
    });
