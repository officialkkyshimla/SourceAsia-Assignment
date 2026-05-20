const getJson = async (endpoint, options = {}) => {
  try {
    const res = await fetch(endpoint, options);
    const json = await res.json();
    return { status: res.status, body: json };
  } catch (error) {
    return { status: 0, body: { error: error.message } };
  }
};

const formatOutput = (status, data) => {
  return `HTTP ${status}\n${JSON.stringify(data, null, 2)}`;
};

const parseCommaSeparated = (value) => {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const bindRateLimitForm = () => {
  const form = document.getElementById('request-form');
  const result = document.getElementById('request-result');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const userId = document.getElementById('request-user-id').value.trim();
    const payloadText = document.getElementById('request-payload').value.trim();

    let payload;
    try {
      payload = JSON.parse(payloadText);
    } catch (error) {
      result.textContent = 'Invalid JSON payload.';
      return;
    }

    const response = await getJson('/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, payload })
    });

    result.textContent = formatOutput(response.status, response.body);
  });
};

const bindStatsButton = () => {
  const button = document.getElementById('stats-button');
  const result = document.getElementById('stats-result');

  button.addEventListener('click', async () => {
    const response = await getJson('/stats');
    result.textContent = formatOutput(response.status, response.body);
  });
};

const bindProductForm = () => {
  const form = document.getElementById('product-form');
  const result = document.getElementById('product-result');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      name: document.getElementById('product-name').value.trim(),
      sku: document.getElementById('product-sku').value.trim(),
      image_urls: parseCommaSeparated(document.getElementById('product-image-urls').value),
      video_urls: parseCommaSeparated(document.getElementById('product-video-urls').value)
    };

    const response = await getJson('/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    result.textContent = formatOutput(response.status, response.body);
  });
};

const bindListForm = () => {
  const form = document.getElementById('list-form');
  const result = document.getElementById('product-list-result');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const limit = document.getElementById('list-limit').value;
    const offset = document.getElementById('list-offset').value;
    const response = await getJson(`/products?limit=${limit}&offset=${offset}`);
    result.textContent = formatOutput(response.status, response.body);
  });
};

const bindDetailForm = () => {
  const form = document.getElementById('detail-form');
  const result = document.getElementById('product-detail-result');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = document.getElementById('detail-id').value.trim();
    const response = await getJson(`/products/${id}`);
    result.textContent = formatOutput(response.status, response.body);
  });
};

const bindMediaForm = () => {
  const form = document.getElementById('media-form');
  const result = document.getElementById('product-media-result');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const payload = {
      image_urls: parseCommaSeparated(document.getElementById('media-image-urls').value),
      video_urls: parseCommaSeparated(document.getElementById('media-video-urls').value)
    };
    const id = document.getElementById('media-id').value.trim();
    const response = await getJson(`/products/${id}/media`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    result.textContent = formatOutput(response.status, response.body);
  });
};

window.addEventListener('DOMContentLoaded', () => {
  bindRateLimitForm();
  bindStatsButton();
  bindProductForm();
  bindListForm();
  bindDetailForm();
  bindMediaForm();
});
