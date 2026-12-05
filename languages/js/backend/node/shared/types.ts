enum StatusCodes {
	OK = 200,
	CREATED = 201,
	BAD_REQUEST_ERROR = 400,
	UNAUTHORIZED_ERROR = 401,
	NOT_FOUND_ERROR = 404,
	DUPLICATE_ERROR = 409,
	BUSINESS_ERROR = 422,
	TOO_MANY_REQUESTS_ERROR = 429,
	SERVER_ERROR = 500
}

export = { StatusCodes };

module.exports.StatusCodes = StatusCodes;
