import { extname } from 'node:path';

const types: Record<string, string> = {
	'.pdf': 'application/pdf',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.heic': 'image/heic',
	'.svg': 'image/svg+xml',
	'.txt': 'text/plain',
	'.md': 'text/markdown',
	'.csv': 'text/csv',
	'.html': 'text/html',
	'.json': 'application/json',
	'.zip': 'application/zip',
	'.doc': 'application/msword',
	'.docx':
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'.xls': 'application/vnd.ms-excel',
	'.xlsx':
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
	'.ppt': 'application/vnd.ms-powerpoint',
	'.pptx':
		'application/vnd.openxmlformats-officedocument.presentationml.presentation',
	'.mp3': 'audio/mpeg',
	'.mp4': 'video/mp4',
	'.mov': 'video/quicktime',
};

// The MIME type for a file name, from its extension. Unknown types are sent
// as generic binary, which Gmail still offers as a download.
export function mimeTypeFor(filename: string): string {
	return types[extname(filename).toLowerCase()] ?? 'application/octet-stream';
}
