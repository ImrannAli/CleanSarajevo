export async function apiRequest(path, method = "GET", body) {
    const options = {
        method,
        credentials: "same-origin"
    };

    if (body !== undefined) {
        options.headers = {
            "Content-Type": "application/json"
        };

        options.body = JSON.stringify(body);
    }

    let response;
    let text;
    try {
        response = await fetch(path, options);
        text = await response.text();
    } catch (cause) {
        throw new Error("Could not reach the server. Please try again.", { cause });
    }

    let data;

    try {
        data = JSON.parse(text);
    } catch {
        console.error("Invalid API response", {
            path,
            method,
            status: response.status,
            contentType: response.headers.get("content-type"),
            responseLength: text.length
        });

        const error = new Error(
            `Unexpected server response (HTTP ${response.status}).`
        );

        error.status = response.status;
        throw error;
    }

    if (!response.ok) {
        const error = new Error(
            data?.message || "Request failed"
        );

        error.status = response.status;
        throw error;
    }

    return data;
}
