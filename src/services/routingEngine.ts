import { Department, IssueCategory } from '../types/complaint';

export const ALL_CATEGORIES: IssueCategory[] = [
  'Wi-Fi / Internet',
  'Electrical / Fan / Lighting',
  'Water / Plumbing',
  'Cleanliness / Washroom',
  'Furniture / Classroom',
  'Security / Safety',
];

export const ALL_DEPARTMENTS: Department[] = [
  'IT Department',
  'Electrical Department',
  'Plumbing Department',
  'Housekeeping Department',
  'Maintenance Department',
  'Security Department',
];

export const CATEGORY_TO_DEPARTMENT: Record<IssueCategory, Department> = {
  'Wi-Fi / Internet': 'IT Department',
  'Electrical / Fan / Lighting': 'Electrical Department',
  'Water / Plumbing': 'Plumbing Department',
  'Cleanliness / Washroom': 'Housekeeping Department',
  'Furniture / Classroom': 'Maintenance Department',
  'Security / Safety': 'Security Department',
};

const CO_ALERT_SAFETY_TERMS = [
  'fire',
  'smoke',
  'spark',
  'exposed wire',
  'live wire',
  'electrocution',
  'gas leak',
  'flooding',
  'collapsed',
  'short circuit',
  'lock broken',
];

export interface RoutingDecision {
  primaryDepartment: Department;
  coAlertDepartment?: Department;
  routingReason: string;
}

export function routeDepartment(
  category: IssueCategory,
  title = '',
  description = ''
): RoutingDecision {
  const primaryDepartment = CATEGORY_TO_DEPARTMENT[category] ?? 'Maintenance Department';
  const combinedText = `${title} ${description}`.toLowerCase();

  const triggersSecurityCoAlert =
    primaryDepartment !== 'Security Department' &&
    CO_ALERT_SAFETY_TERMS.some((term) => combinedText.includes(term));

  if (triggersSecurityCoAlert) {
    return {
      primaryDepartment,
      coAlertDepartment: 'Security Department',
      routingReason: `Auto-routed to ${primaryDepartment} by category "${category}" with Safety Co-Alert to Security Department due to hazard indicators.`,
    };
  }

  return {
    primaryDepartment,
    routingReason: `Auto-routed to ${primaryDepartment} based on category "${category}".`,
  };
}
