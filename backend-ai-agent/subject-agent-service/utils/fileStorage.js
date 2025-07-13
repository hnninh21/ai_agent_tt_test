const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');

let gfsBucket;
const conn = mongoose.connection;

conn.once('open', () => {
  gfsBucket = new GridFSBucket(conn.db, {
    bucketName: 'uploads',
  });
  console.log('GridFSBucket initialized');
});

exports.uploadFile = async (file) => {
  return new Promise((resolve, reject) => {
    const fileName = file.originalname;
    const mimeType = file.mimetype;
    let fileType;

    // Map MIME types to simple file types
    if (mimeType === 'application/pdf') {
      fileType = 'pdf';
    } else if (mimeType === 'application/msword') {
      fileType = 'doc';
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      fileType = 'docx';
    } else if (mimeType === 'text/plain') {
      fileType = 'txt';
    } else {
      reject(new Error('Unsupported file type'));
      return;
    }

    const uploadStream = gfsBucket.openUploadStream(fileName, {
      contentType: mimeType,
    });

    uploadStream.on('finish', () => {
      resolve({
        fileUrl: uploadStream.id.toString(),
        fileType,
      });
    });

    uploadStream.on('error', (err) => {
      reject(new Error('Failed to upload file: ' + err.message));
    });

    uploadStream.write(file.buffer);
    uploadStream.end();
  });
};

exports.getFile = async (fileId) => {
  return new Promise((resolve, reject) => {
    const downloadStream = gfsBucket.openDownloadStream(mongoose.Types.ObjectId(fileId));
    const chunks = [];

    downloadStream.on('data', (chunk) => {
      chunks.push(chunk);
    });

    downloadStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    downloadStream.on('error', (err) => {
      reject(new Error('Failed to retrieve file: ' + err.message));
    });
  });
};