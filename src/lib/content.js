import { portfolio } from "@/data/portfolio";
import { hasText } from "@/lib/utils";

/**
 * Read-only selectors over src/data/portfolio.js. Components use these so
 * that filtering rules (hidden links, null stats…) live in one place.
 */

export function getSocialLinks() {
  return portfolio.socialLinks.filter((link) => hasText(link.url));
}

export function getVisibleStats() {
  return portfolio.stats.filter((stat) => typeof stat.value === "number" && Number.isFinite(stat.value));
}

export function getEmailHref() {
  return hasText(portfolio.contact.email) ? `mailto:${portfolio.contact.email.trim()}` : "";
}

export function getProjects() {
  return portfolio.projects;
}

export function getProject(slug) {
  return portfolio.projects.find((project) => project.slug === slug) ?? null;
}

export function getProjectHref(slug) {
  return `/projects/${slug}`;
}

export function getNextProject(slug) {
  const list = portfolio.projects;
  if (list.length < 2) return null;
  const index = list.findIndex((project) => project.slug === slug);
  return list[(index + 1) % list.length];
}

/**
 * Skills grouped by category, keeping each skill's global index (used to link
 * the HTML list with the 3D universe). Skills with an unknown category id are
 * grouped under that id instead of disappearing.
 */
export function getSkillGroups() {
  const indexed = portfolio.skills.map((skill, index) => ({ ...skill, index }));
  const known = portfolio.skillCategories.map((category) => ({
    ...category,
    skills: indexed.filter((skill) => skill.category === category.id),
  }));
  const knownIds = new Set(portfolio.skillCategories.map((category) => category.id));
  const unknownIds = [...new Set(indexed.filter((s) => !knownIds.has(s.category)).map((s) => s.category))];
  const unknown = unknownIds.map((id) => ({
    id,
    label: id,
    description: "",
    skills: indexed.filter((skill) => skill.category === id),
  }));
  return [...known, ...unknown].filter((group) => group.skills.length > 0);
}
