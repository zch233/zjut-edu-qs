export const getRealURL = (url: string) =>
    url === '/api' ? url : url.includes('http') ? url : window.location.pathname.replace(/^\/bmo-questionnaire-mobile[^/]*\/?/, '').replace(/\/$/, '') + url;
