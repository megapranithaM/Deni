import http from 'http';
import { Buffer } from 'buffer';

const BASE_HOST = 'localhost';
const BASE_PORT = 5000;

function httpRequest(options, body = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
                catch (e) { resolve({ status: res.statusCode, data }); }
            });
        });
        req.on('error', reject);
        if (body) req.write(body);
        req.end();
    });
}

async function test() {
    // 1. Login - token is inside data.data.token
    console.log('1. Logging in as admin...');
    const loginBody = JSON.stringify({ email: 'admin@gmail.com', password: 'admin@123' });
    const loginRes = await httpRequest({
        host: BASE_HOST, port: BASE_PORT,
        path: '/api/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(loginBody) }
    }, loginBody);

    console.log('Login status:', loginRes.status);
    const token = loginRes.data?.data?.token;
    if (!token) {
        console.error('Login failed:', JSON.stringify(loginRes.data));
        return;
    }
    console.log('✅ Login SUCCESS! Role:', loginRes.data.data.role);

    // 2. Create product with multipart/form-data
    console.log('\n2. Creating product...');
    const boundary = '----FormBoundary' + Date.now();
    const fields = {
        name: 'Test Gold Bangle',
        description: 'A beautiful gold bangle for testing',
        category: 'Bangles',
        metalType: 'gold',
        purity: '22K',
        weight: '20',
        makingCharge: '4000',
        stockQuantity: '5',
        tags: 'gold, bangle'
    };
    let formBody = '';
    for (const [key, value] of Object.entries(fields)) {
        formBody += `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${value}\r\n`;
    }
    formBody += `--${boundary}--\r\n`;

    const createRes = await httpRequest({
        host: BASE_HOST, port: BASE_PORT,
        path: '/api/products', method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': `multipart/form-data; boundary=${boundary}`,
            'Content-Length': Buffer.byteLength(formBody)
        }
    }, formBody);

    console.log('Create status:', createRes.status);
    if (createRes.data?.success) {
        console.log('✅ Product created!');
        console.log('   ID:', createRes.data.data._id);
        console.log('   Name:', createRes.data.data.name);
        console.log('   isEnabled:', createRes.data.data.isEnabled);
        console.log('   Price:', createRes.data.data.priceInfo?.totalPrice);
    } else {
        console.error('❌ Product creation FAILED:', JSON.stringify(createRes.data));
        return;
    }

    // 3. Check public products
    console.log('\n3. Checking public products list...');
    const listRes = await httpRequest({ host: BASE_HOST, port: BASE_PORT, path: '/api/products', method: 'GET' });
    console.log('Public products total:', listRes.data.pagination?.total);
    const found = listRes.data.data?.find(p => p.name === 'Test Gold Bangle');
    if (found) {
        console.log('✅ Product IS visible in public collection!');
    } else {
        console.log('❌ Product NOT in public collection. All products:', listRes.data.data?.map(p => p.name));
    }
}

test().catch(console.error);
