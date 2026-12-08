import type { RawCourse } from "./types";

const source =
	"https://github.com/instruction-material/Network-Systems/tree/18bcddabeb77b2b67b6de8873955897a6f5d16ee";
const udp = `${source}/PN1-UDP-Message-Exchange`;
const peer = `${source}/PN2-Framed-Peer-Exchange`;

export const pythonNetworkingCourse: RawCourse = {
	name: "Python Networking",
	modules: [
		{
			id: "python-networking-udp",
			title: "Send and Receive UDP Datagrams",
			estimatedTime: "2 sessions · 45–60 minutes each",
			keyBlocks: ["socket", "loopback", "sendto", "recvfrom", "UTF-8"],
			curriculum: [
				{
					id: "python-networking-sockets",
					title: "From Text to Bytes to a Socket",
					contentKind: "reading",
					content: [
						"This course uses Python 3, functions, and exceptions to build applications that communicate. The site IDE can edit and export project files. Run the socket examples in a local terminal with Python 3.",
						"An IP address identifies a destination at the network layer. A transport port helps the destination host deliver traffic to the correct application. The loopback address `127.0.0.1` sends traffic to the same machine. Binding to port 0 lets the operating system choose an available port which `getsockname()` can report.",
						"With UDP, `sendto` sends one datagram to a destination. `recvfrom` returns one datagram and its sender address. If the buffer is too small, the remaining bytes can be discarded. UDP can lose, duplicate, or reorder datagrams. A socket timeout limits how long the process waits for one."
					].join("\n\n")
				},
				{
					id: "python-networking-datagram-wire-format",
					title: "Read the Bytes in a Numbered Datagram",
					contentKind: "reading",
					content: [
						"The project gives each UDP datagram a two-byte sequence number followed by UTF-8 text. For sequence 258 and text `é`, the expected bytes are `01 02 c3 a9`. The first two bytes use big-endian order. The last two bytes encode one character.",
						"Work through sequence 3 with empty text. The receiver should observe `00 03`, a valid datagram with a header and no text. A receive timeout means no datagram arrived. Explain why the receiver needs to distinguish those outcomes.",
						"Compare 128 ASCII characters with 65 copies of `é`. The first string fits a 128-byte limit; the second uses 130 bytes. Test the encoded length before sending."
					].join("\n\n")
				},
				{
					id: "python-networking-datagram-project",
					title: "Exchange Numbered Messages on Loopback",
					contentKind: "assignment",
					learningPath: "core",
					ideImport: true,
					preserveAssignment: true,
					projectLink: `${udp}/starter`,
					solutionLink: `${udp}/solution`,
					content:
						"Export the starter and run `python -m unittest -v` locally. Implement the encoder and decoder to match the fixed wire examples. Run `python packet_lab.py` and record the three received datagrams, including the empty text. Describe how you would recognize a missing or duplicated sequence in a longer exchange."
				}
			],
			supplementalProjects: []
		},
		{
			id: "python-networking-tcp-and-peers",
			title: "Frame TCP Messages and Exchange Notes Between Peers",
			estimatedTime: "3 sessions · 45–60 minutes each",
			keyBlocks: [
				"TCP",
				"length prefix",
				"partial read",
				"listener",
				"peer"
			],
			curriculum: [
				{
					id: "python-networking-tcp-framing",
					title: "Find Messages in a TCP Stream",
					contentKind: "reading",
					content: [
						"TCP delivers an ordered stream of bytes. One send can arrive in several reads, and several sends can be read together. A two-byte length prefix tells the receiver how many bytes make up one message.",
						"For a payload of seven bytes, the header is `00 07`. If the first body read gives three bytes, ask for the remaining four. An empty read before the frame ends means the stream closed early. Check the advertised length against the protocol limit before gathering the body.",
						"Trace a stream with two complete frames in one read-ready buffer. The first receive loop consumes exactly one header and body. A second call starts at the next header. Use the fixed-byte tests to verify the boundary independently of your encoder."
					].join("\n\n")
				},
				{
					id: "python-networking-peer-roles",
					title: "A Peer Can Listen and Initiate Requests",
					contentKind: "reading",
					content: [
						"Ava and Rin each open a listener on a distinct loopback port. Ava requests Rin’s note on one TCP connection. Rin accepts the request and replies on the same connection. Rin opens a second connection to request Ava’s note. Both programs have listener and client roles.",
						"Draw the two listeners and two connections. Label the temporary source port on each connection separately from the destination listener port. A discovery service can tell a peer where to connect. The note itself travels directly between peers.",
						"The progression from TCP client and server to a peer application is informed by [BYU ECEn 426: Computer Networks](https://ecenetworking.byu.edu/426/). This project uses its own note protocol and prearranged local peers."
					].join("\n\n")
				},
				{
					id: "python-networking-peer-project",
					title: "Build a Two-Peer Note Exchange",
					contentKind: "assignment",
					learningPath: "core",
					ideImport: true,
					preserveAssignment: true,
					projectLink: `${peer}/starter`,
					solutionLink: `${peer}/solution`,
					content: [
						"Export the starter and use local Python 3. Implement the exact-read helper and the frame decoder. Preserve trailing frames, distinguish early EOF from short reads, and reject oversized frames.",
						"Run `python -m unittest -v` and then `python peer_lab.py`. Verify Ava receives Rin’s UTF-8 note and Rin receives Ava’s. In a walkthrough, point out where a peer accepts a request, opens its own outgoing connection, and closes both resources."
					].join("\n\n")
				}
			],
			supplementalProjects: [
				{
					id: "python-networking-peer-practice",
					title: "Add a Note Length Boundary Case",
					contentKind: "assignment",
					learningPath: "challenge",
					ideImport: true,
					preserveAssignment: true,
					projectLink: `${peer}/starter`,
					content:
						"After the peer exchange passes, make a note with multibyte characters. Count the bytes in its entire UTF-8 JSON body, including the metadata. Add one test for a response at the 512-byte limit and another for a response above it. Confirm that the encoder refuses an oversized frame before writing any bytes."
				},
				{
					id: "python-networking-early-eof-practice",
					title: "Trace a Stream That Closes Mid-Frame",
					contentKind: "assignment",
					learningPath: "choice",
					preserveAssignment: true,
					content:
						"The header promises five payload bytes. The next reads return two, one, and then zero bytes. Mark how many bytes are missing before each read. Add a test with the supplied fake connection and verify that receive_frame raises EOFError without trying to parse an incomplete JSON object.",
					projectLink: `${peer}/starter`,
					ideImport: true
				}
			]
		}
	]
};
