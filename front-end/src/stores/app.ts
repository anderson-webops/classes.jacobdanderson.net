// src/stores/app.ts
import type { CourseCodeLearner } from "@/modules/courseAccessCodes";
import { defineStore } from "pinia";
import { api } from "@/api";
import { fetchManagedLearners } from "@/modules/managedLearners";

type Displayable =
	| string
	| number
	| boolean
	| null
	| undefined
	| string[]
	| CourseStatusMap
	| CourseProgress[]
	| Tutor[]
	| (string | Tutor)[];

export type CourseAccessStatus = "current" | "past" | "available";
export type CourseStatusMap = Record<string, CourseAccessStatus>;

/* ------------------------------------------------------------------ */
/*  TypeScript interfaces                                             */
/* ------------------------------------------------------------------ */
export interface Tutor {
	_id: string;
	name: string;
	email: string;
	age: number;
	state: string;
	usersOfTutorLength: number;
	coursePermissions?: string[];
	editTutors: boolean;
	saveEdit: string;
	[key: string]: Displayable;
}

export interface User {
	_id: string;
	name: string;
	email: string;
	age: number;
	state: string;
	recipientName?: string;
	tutors?: (string | Tutor)[];
	courseAccess?: string[];
	courseStatus?: CourseStatusMap;
	courseProgress?: CourseProgress[];
	editUsers: boolean;
	saveEdit: string;
	[key: string]: Displayable;
}

export interface CourseProgress {
	courseId: string;
	completedModuleIds: string[];
	completedItemIds: string[];
	updatedAt?: string;
	updatedBy?: string;
	updatedByRole?: "admin" | "tutor";
}

export interface Admin {
	_id: string;
	name: string;
	email: string;
	editAdmins: boolean;
	saveEdit: string;
	[key: string]: Displayable;
}

/* ------------------------------------------------------------------ */
/*  Pinia store                                                       */
/* ------------------------------------------------------------------ */
export const useAppStore = defineStore("app", {
	state: () => ({
		users: [] as User[],
		tutors: [] as Tutor[],
		admins: [] as Admin[],

		currentUser: null as User | null,
		currentTutor: null as Tutor | null,
		currentAdmin: null as Admin | null,
		currentCourseLearner: null as CourseCodeLearner | null,
		staffWorkspace: null as { studentId: string; tab: string } | null,
		sessionBootstrapStatus: "pending" as "pending" | "ready",

		loginBlock: false,
		signupBlock: false,
		showUsers: false,

		error: null as string | null
	}),

	getters: {
		isLoggedIn: state =>
			!!state.currentUser ||
			!!state.currentTutor ||
			!!state.currentAdmin ||
			!!state.currentCourseLearner,

		isAdmin: state => !!state.currentAdmin,

		accountScopeKey: state =>
			state.currentAdmin
				? `admin:${state.currentAdmin._id}`
				: state.currentTutor
					? `tutor:${state.currentTutor._id}`
					: state.currentUser
						? `user:${state.currentUser._id}`
						: state.currentCourseLearner
							? `classroom:${state.currentCourseLearner._id}`
							: "",

		// Static HTML cannot know the cookie-backed session. Keep navigation
		// neutral until bootstrap finishes or an interactive login succeeds.
		isSessionResolved(): boolean {
			return this.sessionBootstrapStatus === "ready" || this.isLoggedIn;
		}
	},

	actions: {
		async bootstrapSession() {
			try {
				const { data } = await api.get("/accounts/me");
				if (data.adminID) {
					await this.refreshCurrentAdmin();
					this.setCurrentTutor(null);
					this.setCurrentUser(null);
					this.setCurrentCourseLearner(null);
				} else if (data.tutorID) {
					await this.refreshCurrentTutor();
					this.setCurrentAdmin(null);
					this.setCurrentUser(null);
					this.setCurrentCourseLearner(null);
				} else if (data.userID) {
					await this.refreshCurrentUser();
					this.setCurrentAdmin(null);
					this.setCurrentTutor(null);
					this.setCurrentCourseLearner(null);
				} else {
					this.setCurrentAdmin(null);
					this.setCurrentTutor(null);
					this.setCurrentUser(null);
					await this.refreshCurrentCourseLearner();
				}
			} catch {
				this.setCurrentAdmin(null);
				this.setCurrentTutor(null);
				this.setCurrentUser(null);
				this.setCurrentCourseLearner(null);
			} finally {
				this.sessionBootstrapStatus = "ready";
			}
		},

		/* ---------- setters ---------- */
		setUsers(u: User[]) {
			this.users = u;
		},
		setTutors(t: Tutor[]) {
			this.tutors = t;
		},
		/*		setAdmins(a: Admin[]) {
			this.admins = a;
		}, */
		setCurrentUser(u: User | null) {
			if (this.currentUser?._id !== u?._id) {
				this.staffWorkspace = null;
				this.users = [];
				this.tutors = [];
			}
			this.currentUser = u;
		},
		setCurrentTutor(t: Tutor | null) {
			if (this.currentTutor?._id !== t?._id) {
				this.staffWorkspace = null;
				this.users = [];
				this.tutors = [];
			}
			this.currentTutor = t;
		},
		setCurrentAdmin(a: Admin | null) {
			if (this.currentAdmin?._id !== a?._id) {
				this.staffWorkspace = null;
				this.users = [];
				this.tutors = [];
			}
			this.currentAdmin = a;
		},
		setCurrentCourseLearner(learner: CourseCodeLearner | null) {
			if (this.currentCourseLearner?._id !== learner?._id) {
				this.staffWorkspace = null;
				this.users = [];
				this.tutors = [];
			}
			this.currentCourseLearner = learner;
		},
		setLoginBlock(v: boolean) {
			this.loginBlock = v;
		},
		setSignupBlock(v: boolean) {
			this.signupBlock = v;
		},
		/*		setShowUsers(v: boolean) {
			this.showUsers = v;
		}, */
		setError(e: string | null) {
			this.error = e;
		},

		/* ---------- data fetchers ---------- */
		async fetchUsers() {
			const adminId = this.currentAdmin?._id;
			if (!adminId) {
				this.users = [];
				return;
			}
			try {
				const data = await fetchManagedLearners({ role: "admin" });
				if (this.currentAdmin?._id === adminId) this.setUsers(data);
			} catch (e) {
				if (this.currentAdmin?._id === adminId) this.users = [];
				throw e;
			}
		},

		async fetchTutors() {
			const identity = this.accountScopeKey;
			if (!this.currentAdmin && !this.currentTutor && !this.currentUser) {
				this.tutors = [];
				return;
			}
			try {
				const { data } = await api.get<Tutor[]>("/tutors");
				if (this.accountScopeKey === identity) {
					this.setTutors(data);
				}
			} catch (e) {
				if (this.accountScopeKey === identity) {
					this.tutors = [];
				}
				throw e;
			}
		},

		/*		async getUsersOfTutor() {
			if (!this.currentTutor) return;
			try {
				const { data } = await api.get<User[]>(
					`/users/oftutor/${this.currentTutor._id}`
				);
				this.setUsers(data);
			} catch (e) {
				console.error(e);
			}
		}, */

		/* ---------- session helpers ---------- */
		async logout() {
			try {
				await api.delete("/accounts/logout"); // one endpoint for all roles
				this.setCurrentTutor(null);
				this.setCurrentUser(null);
				this.setCurrentAdmin(null);
				this.setCurrentCourseLearner(null);
				this.setError(null);
			} catch (e: any) {
				this.setError(e.message);
			}
		},

		async refreshCurrentUser() {
			try {
				const { data } = await api.get<{ currentUser: User }>(
					"/users/loggedin"
				);
				this.setCurrentUser(data.currentUser);
			} catch {
				this.setCurrentUser(null);
			}
		},

		async refreshCurrentTutor() {
			try {
				const { data } = await api.get<{ currentTutor: Tutor }>(
					"/tutors/loggedin"
				);
				this.setCurrentTutor(data.currentTutor);
			} catch {
				this.setCurrentTutor(null);
			}
		},

		async refreshCurrentAdmin() {
			try {
				const { data } = await api.get<{ currentAdmin: Admin }>(
					"/admins/loggedin"
				);
				this.setCurrentAdmin(data.currentAdmin);
			} catch {
				this.setCurrentAdmin(null);
			}
		},

		async refreshCurrentCourseLearner() {
			try {
				const { data } = await api.get<{
					currentCourseLearner: CourseCodeLearner | null;
				}>("/course-access/me");
				this.setCurrentCourseLearner(data.currentCourseLearner);
			} catch {
				this.setCurrentCourseLearner(null);
			}
		},

		async redeemCourseAccessCode(
			code: string,
			username: string,
			password: string
		) {
			const { data } = await api.post<{
				currentCourseLearner: CourseCodeLearner;
			}>("/course-access/redeem", { code, username, password });
			this.setCurrentAdmin(null);
			this.setCurrentTutor(null);
			this.setCurrentUser(null);
			this.setCurrentCourseLearner(data.currentCourseLearner);
			return data.currentCourseLearner;
		}
	}
});
