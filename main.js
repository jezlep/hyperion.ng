const startShareButton = document.getElementById('start-share');
const receiverButton = document.getElementById('receiver');
const videoElement = document.getElementById('video');

// IMPORTANT: Replace 'localhost' with the IP address of the computer running the signaling server.
const socket = new WebSocket('ws://localhost:8080');

let peerConnection;

const configuration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

startShareButton.addEventListener('click', async () => {
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
  videoElement.srcObject = stream;

  peerConnection = new RTCPeerConnection(configuration);
  stream.getTracks().forEach(track => peerConnection.addTrack(track, stream));

  peerConnection.onicecandidate = event => {
    if (event.candidate) {
      socket.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
    }
  };

  const offer = await peerConnection.createOffer();
  await peerConnection.setLocalDescription(offer);
  socket.send(JSON.stringify({ type: 'offer', offer: offer }));
});

receiverButton.addEventListener('click', () => {
  peerConnection = new RTCPeerConnection(configuration);

  peerConnection.onicecandidate = event => {
    if (event.candidate) {
      socket.send(JSON.stringify({ type: 'candidate', candidate: event.candidate }));
    }
  };

  peerConnection.ontrack = event => {
    videoElement.srcObject = event.streams[0];
  };
});

socket.onmessage = async (event) => {
  const message = JSON.parse(event.data);

  if (message.type === 'offer') {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(message.offer));
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    socket.send(JSON.stringify({ type: 'answer', answer: answer }));
  } else if (message.type === 'answer') {
    await peerConnection.setRemoteDescription(new RTCSessionDescription(message.answer));
  } else if (message.type === 'candidate') {
    await peerConnection.addIceCandidate(new RTCIceCandidate(message.candidate));
  }
};
